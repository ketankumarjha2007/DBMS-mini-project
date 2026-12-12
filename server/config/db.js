const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dbHost = process.env.DB_HOST || 'localhost';
const useSsl =
  process.env.DB_SSL === 'true' ||
  (process.env.DB_SSL !== 'false' && dbHost !== 'localhost' && dbHost !== '127.0.0.1');

const pool = mysql.createPool({
  host: dbHost,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campusevents_db',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  waitForConnections: true,
  connectionLimit: 15,
  multipleStatements: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  decimalNumbers: true
});

// Self-test database connectivity on boot
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Pool connected successfully to database:', process.env.DB_NAME || 'campusevents_db');
    connection.release();
  } catch (err) {
    console.error('❌ Database Connection Pool Error:', err.message);
  }
})();

module.exports = pool;
