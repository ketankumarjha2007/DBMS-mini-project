import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Clock, MapPin, ArrowLeft, CheckCircle2, AlertCircle, QrCode,
  Pencil, Ban, Trash2, CreditCard, X
} from 'lucide-react';
import api from '../api/axios';
import QRPassModal from '../components/common/QRPassModal';
import { formatFullDate, formatTimeRange } from '../utils/dateUtils';

const TICK_COUNT = 40;
const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b46a]';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const ConfirmModal = ({ title, body, confirmLabel, danger, loading, onConfirm, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-2xl border border-stone-800 bg-[#1b1917] p-6 shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className={`${SERIF} text-xl font-semibold text-stone-50`}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-800 hover:text-stone-100 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm leading-relaxed text-stone-300">{body}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={`rounded-xl border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 ${FOCUS}`}
          >
            Keep event
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${
              danger
                ? 'bg-rose-500 text-white hover:bg-rose-400'
                : 'bg-[#d8b46a] text-[#1c1608] hover:bg-[#e6c67f]'
            } ${FOCUS}`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const EventDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, role, user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [mounted, setMounted] = useState(false);

  // Management modals
  const [confirmAction, setConfirmAction] = useState(null); // 'cancel' | 'delete' | null
  const [actionLoading, setActionLoading] = useState(false);

  // Post-registration modal
  const [passData, setPassData] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchEventDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (loading || !event) {
      setMounted(false);
      return undefined;
    }
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, [loading, event]);

  const fetchEventDetails = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get(`/events/${id}`);
      if (res.data.success) {
        setEvent(res.data.event);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFreeRegister = async () => {
    setRegistering(true);
    setFeedback({ text: '', type: '' });

    try {
      const res = await api.post('/registrations', {
        event_id: parseInt(id, 10)
      });

      if (res.data.success) {
        setFeedback({ text: res.data.message || 'Seat confirmed successfully!', type: 'success' });
        setPassData({
          ...res.data.registration,
          event_title: event.title,
          club_name: event.club_name,
          event_date: event.event_date,
          start_time: event.start_time,
          venue_name: event.venue_name,
          building: event.building
        });
        setShowQRModal(true);
        fetchEventDetails(true);
      }
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Registration failed. Check seating availability.',
        type: 'error'
      });
    } finally {
      setRegistering(false);
    }
  };

  const handlePaidRegister = async () => {
    setRegistering(true);
    setFeedback({ text: '', type: '' });

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setFeedback({
          text: 'Could not load Razorpay Checkout. Check your internet connection and try again.',
          type: 'error'
        });
        setRegistering(false);
        return;
      }

      const orderRes = await api.post('/payments/create-order', {
        event_id: parseInt(id, 10)
      });

      const { order, keyId } = orderRes.data;
      let handled = false;

      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'campusEvents',
        description: event.title,
        order_id: order.id,
        prefill: {
          name: user?.full_name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#d8b46a'
        },
        handler: async (response) => {
          handled = true;
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyRes.data.success) {
              setFeedback({
                text: verifyRes.data.message || 'Payment verified and seat confirmed!',
                type: 'success'
              });
              setPassData({
                ...verifyRes.data.registration,
                event_title: event.title,
                club_name: event.club_name,
                event_date: event.event_date,
                start_time: event.start_time,
                venue_name: event.venue_name,
                building: event.building
              });
              setShowQRModal(true);
              fetchEventDetails(true);
            }
          } catch (verifyErr) {
            setFeedback({
              text:
                verifyErr.response?.data?.message ||
                'Payment verification failed. No seat was booked.',
              type: 'error'
            });
            fetchEventDetails(true);
          } finally {
            setRegistering(false);
          }
        },
        modal: {
          ondismiss: async () => {
            if (handled) return;
            try {
              await api.post('/payments/mark-failed', {
                razorpay_order_id: order.id,
                reason: 'Checkout closed by user before payment completion'
              });
            } catch (_) {}
            setFeedback({
              text: 'Payment was cancelled before completion. No seat was booked.',
              type: 'error'
            });
            setRegistering(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (resp) => {
        handled = true;
        const reason = resp?.error?.description || 'Payment failed in Razorpay Checkout.';
        try {
          await api.post('/payments/mark-failed', {
            razorpay_order_id: order.id,
            razorpay_payment_id: resp?.error?.metadata?.payment_id || null,
            reason
          });
        } catch (_) {}
        setFeedback({
          text: `Payment failed: ${reason}`,
          type: 'error'
        });
        setRegistering(false);
      });

      rzp.open();
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Unable to start payment. Please try again.',
        type: 'error'
      });
      setRegistering(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (role !== 'student') {
      setFeedback({ text: 'Only verified student accounts can enroll in campus events.', type: 'error' });
      return;
    }

    if (parseFloat(event.registration_fee) > 0) {
      await handlePaidRegister();
    } else {
      await handleFreeRegister();
    }
  };

  const handleConfirmManage = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    setFeedback({ text: '', type: '' });

    try {
      if (confirmAction === 'cancel') {
        const res = await api.patch(`/events/${id}/cancel`);
        setFeedback({ text: res.data.message || 'Event cancelled.', type: 'success' });
        setConfirmAction(null);
        fetchEventDetails(true);
      } else if (confirmAction === 'delete') {
        const res = await api.delete(`/events/${id}`);
        if (res.data.success) {
          navigate(role === 'admin' ? '/admin' : '/coordinator');
        }
      }
    } catch (err) {
      setFeedback({
        text: err.response?.data?.message || 'Action could not be completed.',
        type: 'error'
      });
      setConfirmAction(null);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-stone-950">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-12" aria-busy="true" aria-label="Loading event details">
          <div className="h-80 animate-pulse rounded-3xl bg-stone-900" />
          <div className="mt-10 h-4 max-w-xl animate-pulse rounded-lg bg-stone-900" />
          <div className="mt-3 h-4 max-w-sm animate-pulse rounded-lg bg-stone-900" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="bg-stone-950">
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className={`${SERIF} mb-2 text-3xl font-semibold text-stone-50`}>We couldn't find this event</h1>
          <p className="mb-6 text-sm text-stone-400">It may have been removed, or it hasn't been approved yet.</p>
          <Link
            to="/events"
            className={`inline-block rounded-xl bg-[#d8b46a] px-5 py-3 text-sm font-bold text-[#1c1608] transition hover:bg-[#e6c67f] ${FOCUS}`}
          >
            Browse events
          </Link>
        </div>
      </div>
    );
  }

  const registeredCount = parseInt(event.registered_count || 0, 10);
  const maxCapacity = parseInt(event.max_capacity || 100, 10);
  const seatsRemaining = Math.max(0, maxCapacity - registeredCount);
  const isRegistered = Boolean(event.isUserRegistered || event.is_registered);

  const deadlinePassed =
    event.registration_deadline && new Date() > new Date(event.registration_deadline);

  const isRegistrationClosed =
    event.status === 'completed' ||
    event.status === 'cancelled' ||
    seatsRemaining === 0 ||
    deadlinePassed;

  let closedReason = 'Registration is closed';
  if (event.status === 'cancelled') closedReason = 'This event was cancelled';
  else if (event.status === 'completed') closedReason = 'This event has ended';
  else if (seatsRemaining === 0) closedReason = 'All seats are taken';
  else if (deadlinePassed) closedReason = 'The registration deadline has passed';

  let filledTicks = registeredCount > 0
    ? Math.max(1, Math.round((registeredCount / maxCapacity) * TICK_COUNT))
    : 0;
  filledTicks = Math.min(filledTicks, seatsRemaining === 0 ? TICK_COUNT : TICK_COUNT - 1);

  const hasFee = parseFloat(event.registration_fee) > 0;

  const goldBtn = `flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1c1608] px-4 py-3.5 text-[15px] font-bold text-[#f6ecd5] transition hover:bg-stone-900 active:translate-y-px disabled:cursor-progress disabled:opacity-55 ${FOCUS}`;

  const renderAction = () => {
    if (event.status === 'cancelled') {
      return (
        <div className="mt-auto rounded-2xl border-2 border-dashed border-rose-900/50 bg-rose-950/20 px-4 py-3.5 text-sm font-semibold leading-snug text-rose-950">
          This event was cancelled. Registration and entry passes are disabled.
        </div>
      );
    }

    if (isRegistered) {
      return (
        <div className="mt-auto flex flex-col gap-2.5">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" />
            <span>Your seat is confirmed</span>
          </p>
          <Link to="/student/registrations" className={goldBtn}>
            <QrCode className="h-4 w-4" />
            <span>View QR pass</span>
          </Link>
          {passData && !showQRModal && (
            <button
              type="button"
              onClick={() => setShowQRModal(true)}
              className={`p-2 text-sm font-semibold text-[#1c1608] underline underline-offset-4 ${FOCUS}`}
            >
              Show pass here
            </button>
          )}
        </div>
      );
    }

    if (isRegistrationClosed) {
      return (
        <p className="mt-auto rounded-2xl border-2 border-dashed border-[#1c1608]/35 px-4 py-3.5 text-sm font-semibold leading-snug">
          {closedReason}
        </p>
      );
    }

    if (!isAuthenticated) {
      return (
        <Link to="/login" className={`${goldBtn} mt-auto`}>
          Sign in to register
        </Link>
      );
    }

    if (role !== 'student') {
      return (
        <p className="mt-auto rounded-2xl border-2 border-dashed border-[#1c1608]/35 px-4 py-3.5 text-sm font-semibold leading-snug">
          Registration needs a student account. You're signed in as {role}.
        </p>
      );
    }

    return (
      <button type="button" onClick={handleRegister} disabled={registering} className={`${goldBtn} mt-auto`}>
        {hasFee && <CreditCard className="h-4 w-4" />}
        <span>
          {registering
            ? hasFee
              ? 'Opening payment…'
              : 'Booking your seat…'
            : hasFee
              ? `Pay ₹${event.registration_fee} & Book`
              : 'Book my seat'}
        </span>
      </button>
    );
  };

  const notch = 'absolute h-7 w-7 rounded-full bg-stone-950';

  return (
    <div className="bg-stone-950 text-stone-200">
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/events"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold text-stone-400 transition hover:text-stone-100 ${FOCUS}`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All events</span>
          </Link>

          {event.can_manage && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/coordinator/events/${event.id}/edit`}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#1b1917] px-3 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-[#d8b46a] hover:text-[#d8b46a] ${FOCUS}`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Link>
              {event.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => setConfirmAction('cancel')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#1b1917] px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:border-amber-400 ${FOCUS}`}
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Cancel event</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-[#1b1917] px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:border-rose-400 ${FOCUS}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>

        {/* The ticket */}
        <article
          className={`grid grid-cols-1 overflow-hidden rounded-3xl border border-stone-800 shadow-[0_32px_70px_-40px_rgba(216,180,106,0.28)] transition duration-500 ease-out motion-reduce:transition-none md:grid-cols-[minmax(0,1fr)_19.5rem] ${
            mounted ? 'translate-y-0 opacity-100' : 'translate-y-3.5 opacity-0'
          }`}
        >
          {/* Main body */}
          <div className="flex min-w-0 flex-col gap-7 bg-[#1b1917] px-5 pb-8 pt-7 text-stone-100 sm:px-6 md:px-10 md:pb-10 md:pt-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-[#d8b46a]/30 bg-[#d8b46a]/15 px-3.5 py-1 text-[13px] font-semibold text-[#e6c67f]">
                {event.club_name}{event.club_code ? ` (${event.club_code})` : ''}
              </span>
              {event.category_name && (
                <span className="text-sm text-stone-400">{event.category_name}</span>
              )}
              {event.status === 'cancelled' && (
                <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300">
                  Cancelled
                </span>
              )}
            </div>

            <h1
              className={`${SERIF} break-words text-3xl font-semibold leading-tight tracking-tight [text-wrap:balance] sm:text-5xl lg:text-6xl`}
            >
              {event.title}
            </h1>

            <dl className="mt-auto grid grid-cols-1 gap-5 border-t border-stone-800 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-stone-400">
                  <Calendar className="h-3.5 w-3.5 text-[#d8b46a]" /> Date
                </dt>
                <dd className="mt-1 font-semibold leading-snug text-stone-100">{formatFullDate(event.event_date)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-stone-400">
                  <Clock className="h-3.5 w-3.5 text-[#d8b46a]" /> Time
                </dt>
                <dd className="mt-1 font-semibold leading-snug text-stone-100">
                  {formatTimeRange(event.start_time, event.end_time)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[13px] text-stone-400">
                  <MapPin className="h-3.5 w-3.5 text-[#d8b46a]" /> Venue
                </dt>
                <dd className="mt-1 font-semibold leading-snug text-stone-100">
                  {event.venue_name}
                  {event.building && (
                    <span className="mt-0.5 block text-sm font-normal text-stone-400">{event.building}</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Stub */}
          <aside className="relative flex flex-col gap-7 border-t-2 border-dashed border-[#1c1608]/25 bg-[#d8b46a] px-5 pb-7 pt-8 text-[#1c1608] sm:px-6 md:border-l-2 md:border-t-0 md:px-7 md:py-8">
            <span
              aria-hidden="true"
              className={`${notch} -left-3.5 -top-[15px] md:-left-[15px] md:-top-3.5 md:right-auto`}
            />
            <span
              aria-hidden="true"
              className={`${notch} -right-3.5 -top-[15px] md:-bottom-3.5 md:-left-[15px] md:right-auto md:top-auto`}
            />

            {isRegistered && (
              <div
                aria-hidden="true"
                className={`${SERIF} absolute right-5 top-5 -rotate-[8deg] rounded-lg border-2 border-[#1c1608] px-3 py-1 text-sm font-bold text-[#1c1608] transition duration-300 delay-500 motion-reduce:transition-none ${
                  mounted ? 'scale-100 opacity-100' : 'scale-[1.8] opacity-0'
                }`}
              >
                Registered
              </div>
            )}

            <div>
              <span className="text-[13px] font-semibold text-[#1c1608]/70">Entry</span>
              <strong className={`${SERIF} block text-4xl font-semibold leading-none tracking-tight`}>
                {hasFee ? `₹${event.registration_fee}` : 'Free'}
              </strong>
            </div>

            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#1c1608]/70">Seats left</span>
                <span
                  className={`${SERIF} text-xl font-semibold ${seatsRemaining === 0 ? 'text-rose-900' : ''}`}
                >
                  {seatsRemaining === 0 ? 'None' : seatsRemaining}
                  <small className="ml-1 font-sans text-xs font-medium text-[#1c1608]/70">of {maxCapacity}</small>
                </span>
              </div>
              <div
                role="img"
                aria-label={`${registeredCount} of ${maxCapacity} seats booked`}
                className="grid h-6 grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px]"
              >
                {Array.from({ length: TICK_COUNT }, (_, i) => {
                  const filled = i < filledTicks;
                  return (
                    <span
                      key={i}
                      style={filled ? { transitionDelay: `${350 + i * 14}ms` } : undefined}
                      className={`origin-bottom rounded-[1px] ${
                        filled
                          ? `bg-[#1c1608] transition duration-300 ease-out motion-reduce:transition-none ${
                              mounted ? 'scale-y-100 opacity-100' : 'scale-y-[0.2] opacity-0'
                            }`
                          : 'bg-[#1c1608]/20'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {renderAction()}
          </aside>
        </article>

        {/* Feedback */}
        {feedback.text && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-start gap-2.5 rounded-xl border-l-4 px-4 py-3.5 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-400 bg-emerald-400/10 text-emerald-300'
                : 'border-rose-400 bg-rose-400/10 text-rose-300'
            }`}
          >
            {feedback.type === 'success'
              ? <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0" />
              : <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Details */}
        <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-12">
          <div>
            <h2 className={`${SERIF} mb-4 text-2xl font-semibold tracking-tight text-stone-50`}>About this event</h2>
            <p className="max-w-[66ch] whitespace-pre-line break-words text-base leading-7 text-stone-300">
              {event.description}
            </p>
          </div>

          <dl className="self-start border-t-2 border-[#d8b46a]">
            <div className="border-b border-stone-800 py-3.5">
              <dt className="text-[13px] text-stone-400">Hosted by</dt>
              <dd className="mt-0.5 font-semibold text-stone-100">{event.club_name}</dd>
            </div>
            {event.registration_deadline && (
              <div className="border-b border-stone-800 py-3.5">
                <dt className="text-[13px] text-stone-400">Register by</dt>
                <dd className="mt-0.5 font-semibold text-stone-100">{formatFullDate(event.registration_deadline)}</dd>
              </div>
            )}
            <div className="border-b border-stone-800 py-3.5">
              <dt className="text-[13px] text-stone-400">Booked so far</dt>
              <dd className="mt-0.5 font-semibold text-stone-100">{registeredCount} of {maxCapacity} seats</dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Confirmation Modal for Cancel / Delete */}
      {confirmAction === 'cancel' && (
        <ConfirmModal
          title="Cancel this event?"
          body={`"${event.title}" will be marked as cancelled and registrations will close, while all existing registrations, attendance, and payment records are preserved.`}
          confirmLabel="Yes, cancel event"
          danger={false}
          loading={actionLoading}
          onConfirm={handleConfirmManage}
          onClose={() => setConfirmAction(null)}
        />
      )}
      {confirmAction === 'delete' && (
        <ConfirmModal
          title="Delete this event permanently?"
          body={`This permanently removes "${event.title}". Deletion is only allowed if there are no registrations or payments.`}
          confirmLabel="Delete permanently"
          danger={true}
          loading={actionLoading}
          onConfirm={handleConfirmManage}
          onClose={() => setConfirmAction(null)}
        />
      )}

      {/* QR Pass Modal */}
      {passData && (
        <QRPassModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          passData={passData}
        />
      )}
    </div>
  );
};

export default EventDetailsPage;
