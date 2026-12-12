const crypto = require('crypto');
const Razorpay = require('razorpay');
const pool = require('../config/db');
const { generateQRCode } = require('../services/qrService');

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured on the server.');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
}

// POST /api/payments/create-order
const createOrder = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { event_id } = req.body;
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(403).json({
        success: false,
        message: 'Only registered students can pay for campus events.'
      });
    }

    if (!event_id) {
      return res.status(400).json({ success: false, message: 'Event ID is required.' });
    }

    await conn.beginTransaction();

    const [events] = await conn.query(
      `SELECT id, title, registration_fee, max_capacity, registration_deadline, approval_status, status
       FROM events
       WHERE id = ?
       FOR UPDATE`,
      [event_id]
    );

    if (events.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Requested event does not exist.' });
    }

    const event = events[0];

    if (event.approval_status !== 'approved') {
      await conn.rollback();
      return res.status(403).json({
        success: false,
        message: 'Cannot register: This event has not been approved by college administration.'
      });
    }

    if (event.status === 'cancelled' || event.status === 'completed') {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: event.status === 'cancelled' ? 'This event has been cancelled.' : 'This event has already ended.'
      });
    }

    if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
      await conn.rollback();
      return res.status(410).json({
        success: false,
        message: 'Registration closed: The deadline for this event has passed.'
      });
    }

    const feeInRupees = parseFloat(event.registration_fee);
    if (!Number.isFinite(feeInRupees) || feeInRupees <= 0) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: 'This is a free event. Use the standard registration flow.'
      });
    }

    const [existingReg] = await conn.query(
      `SELECT id FROM registrations WHERE event_id = ? AND student_id = ? AND status = 'confirmed' LIMIT 1`,
      [event.id, studentId]
    );

    if (existingReg.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        code: 'ERR_DUPLICATE_REGISTRATION',
        message: 'You are already registered for this event.'
      });
    }

    const [countRows] = await conn.query(
      `SELECT COUNT(*) AS count FROM registrations WHERE event_id = ? AND status = 'confirmed'`,
      [event.id]
    );

    if (countRows[0].count >= event.max_capacity) {
      await conn.rollback();
      return res.status(422).json({
        success: false,
        code: 'ERR_CAPACITY_FULL',
        message: 'Registration closed: Event capacity limit has been reached.'
      });
    }

    await conn.commit();

    // Always read fee from the database; never trust client amount
    const amountInPaise = Math.round(feeInRupees * 100);
    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `evt_${event.id}_stu_${studentId}_${Date.now()}`,
      notes: {
        event_id: String(event.id),
        student_id: String(studentId),
        user_id: String(req.user.id)
      }
    });

    await pool.query(
      `INSERT INTO payments (user_id, student_id, event_id, razorpay_order_id, amount, currency, status)
       VALUES (?, ?, ?, ?, ?, 'INR', 'created')`,
      [req.user.id, studentId, event.id, order.id, feeInRupees.toFixed(2)]
    );

    return res.status(201).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      },
      keyId: process.env.RAZORPAY_KEY_ID,
      event: {
        id: event.id,
        title: event.title,
        registration_fee: feeInRupees
      }
    });
  } catch (error) {
    try { await conn.rollback(); } catch (_) {}
    next(error);
  } finally {
    conn.release();
  }
};

// POST /api/payments/verify
const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(403).json({
        success: false,
        message: 'Only registered students can complete event payments.'
      });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing Razorpay payment verification details.'
      });
    }

    const [paymentRows] = await pool.query(
      `SELECT id, user_id, student_id, event_id, registration_id, amount, status
       FROM payments
       WHERE razorpay_order_id = ? AND user_id = ?`,
      [razorpay_order_id, req.user.id]
    );

    if (paymentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payment order not found for your account.'
      });
    }

    const payment = paymentRows[0];

    // Idempotent return if already verified and registered
    if (payment.status === 'paid' && payment.registration_id) {
      const [existingReg] = await pool.query(
        `SELECT r.id, r.registration_token, r.qr_code_url, r.status, r.registered_at,
                e.title AS event_title, e.event_date, e.start_time, e.end_time,
                v.venue_name, v.building, c.club_name
         FROM registrations r
         JOIN events e ON r.event_id = e.id
         JOIN venues v ON e.venue_id = v.id
         JOIN clubs c ON e.club_id = c.id
         WHERE r.id = ?`,
        [payment.registration_id]
      );
      return res.status(200).json({
        success: true,
        message: 'Payment already verified and registration confirmed.',
        registration: existingReg[0]
      });
    }

    // Verify HMAC SHA256 signature using server secret
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({
        success: false,
        message: 'Payment verification unavailable: server secret not configured.'
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(String(razorpay_signature), 'utf8');
    const isSignatureValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isSignatureValid) {
      await pool.query(
        `UPDATE payments
         SET razorpay_payment_id = ?, status = 'failed', failure_reason = 'Invalid payment signature'
         WHERE id = ?`,
        [razorpay_payment_id, payment.id]
      );
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Registration was not created.'
      });
    }

    // Generate unique cryptographic token & QR pass before atomic registration
    const rawToken = `PASS-${payment.event_id}-${studentId}-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;
    const qrDataUrl = await generateQRCode(rawToken);

    // Atomic stored procedure locks event row FOR UPDATE to prevent overbooking & duplicates
    const [results] = await pool.query(
      `CALL sp_register_student_for_event(?, ?, ?, ?, @p_registration_id, @p_status_code, @p_message);
       SELECT @p_registration_id AS registration_id, @p_status_code AS status_code, @p_message AS message;`,
      [payment.event_id, studentId, rawToken, qrDataUrl]
    );

    const outParams = Array.isArray(results) && results.length > 1 ? results[1][0] : null;

    if (!outParams || outParams.status_code !== 'SUCCESS') {
      const errCode = outParams ? outParams.status_code : 'ERR_UNKNOWN';
      const errMsg = outParams ? outParams.message : 'Registration failed after payment.';

      // Attempt automatic refund if the last seat was taken or duplicate occurred
      let finalStatus = 'paid';
      let refundNote = errMsg;
      try {
        const razorpay = getRazorpayInstance();
        await razorpay.payments.refund(razorpay_payment_id, {
          notes: { reason: errCode }
        });
        finalStatus = 'refunded';
        refundNote = `${errMsg} Automatic refund initiated for payment ${razorpay_payment_id}.`;
      } catch (refundErr) {
        refundNote = `${errMsg} Payment ID ${razorpay_payment_id} is eligible for a manual refund.`;
      }

      await pool.query(
        `UPDATE payments
         SET razorpay_payment_id = ?, razorpay_signature = ?, status = ?, failure_reason = ?
         WHERE id = ?`,
        [razorpay_payment_id, razorpay_signature, finalStatus, refundNote.slice(0, 255), payment.id]
      );

      let httpStatus = 400;
      if (errCode === 'ERR_DUPLICATE_REGISTRATION') httpStatus = 409;
      if (errCode === 'ERR_CAPACITY_FULL') httpStatus = 422;
      if (errCode === 'ERR_DEADLINE_EXCEEDED') httpStatus = 410;
      if (errCode === 'ERR_EVENT_NOT_APPROVED') httpStatus = 403;

      return res.status(httpStatus).json({
        success: false,
        code: errCode,
        message: refundNote
      });
    }

    // Link payment to confirmed registration
    await pool.query(
      `UPDATE payments
       SET razorpay_payment_id = ?, razorpay_signature = ?, registration_id = ?, status = 'paid', failure_reason = NULL
       WHERE id = ?`,
      [razorpay_payment_id, razorpay_signature, outParams.registration_id, payment.id]
    );

    const [regDetails] = await pool.query(
      `SELECT r.id, r.registration_token, r.qr_code_url, r.status, r.registered_at,
              e.title AS event_title, e.event_date, e.start_time, e.end_time,
              v.venue_name, v.building, c.club_name
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       JOIN venues v ON e.venue_id = v.id
       JOIN clubs c ON e.club_id = c.id
       WHERE r.id = ?`,
      [outParams.registration_id]
    );

    return res.status(201).json({
      success: true,
      message: 'Payment verified and seat confirmed!',
      registration: regDetails[0],
      payment: {
        razorpay_order_id,
        razorpay_payment_id,
        amount: payment.amount,
        currency: 'INR',
        status: 'paid'
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/payments/mark-failed
const markPaymentFailed = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, reason } = req.body;

    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    await pool.query(
      `UPDATE payments
       SET status = 'failed',
           razorpay_payment_id = COALESCE(?, razorpay_payment_id),
           failure_reason = ?
       WHERE razorpay_order_id = ? AND user_id = ? AND status = 'created'`,
      [
        razorpay_payment_id || null,
        (reason || 'Payment was cancelled or failed.').slice(0, 255),
        razorpay_order_id,
        req.user.id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Payment failure recorded.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  markPaymentFailed
};
