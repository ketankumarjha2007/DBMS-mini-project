const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require('../config/db');

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      student_id INT NOT NULL,
      event_id INT NOT NULL,
      registration_id INT DEFAULT NULL,
      razorpay_order_id VARCHAR(64) NOT NULL UNIQUE,
      razorpay_payment_id VARCHAR(64) DEFAULT NULL UNIQUE,
      razorpay_signature VARCHAR(128) DEFAULT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      currency CHAR(3) NOT NULL DEFAULT 'INR',
      status ENUM('created', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'created',
      failure_reason VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_payments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_payments_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_payments_registration FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE SET NULL ON UPDATE CASCADE,
      CONSTRAINT chk_payment_amount CHECK (amount > 0)
    ) ENGINE=InnoDB;
  `);

  const indexes = [
    ['idx_payments_user', 'CREATE INDEX idx_payments_user ON payments(user_id)'],
    ['idx_payments_event', 'CREATE INDEX idx_payments_event ON payments(event_id)'],
    ['idx_payments_status', 'CREATE INDEX idx_payments_status ON payments(status)']
  ];

  for (const [name, sql] of indexes) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS cnt FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'payments' AND index_name = ?`,
      [name]
    );
    if (rows[0].cnt === 0) {
      await pool.query(sql);
    }
  }

  console.log('payments table and indexes verified.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration error:', err.message);
  process.exit(1);
});
