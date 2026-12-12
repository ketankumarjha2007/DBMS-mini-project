const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const eventsRoutes = require('./routes/events');
const registrationsRoutes = require('./routes/registrations');
const attendanceRoutes = require('./routes/attendance');
const certificatesRoutes = require('./routes/certificates');
const clubsRoutes = require('./routes/clubs');
const venuesRoutes = require('./routes/venues');
const studentsRoutes = require('./routes/students');
const analyticsRoutes = require('./routes/analytics');
const notificationsRoutes = require('./routes/notifications');
const categoriesRoutes = require('./routes/categories');
const paymentsRoutes = require('./routes/payments');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL?.replace(/\/$/, ''),
  'https://campusevents.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure upload directories exist
const uploadDir = path.join(__dirname, 'uploads/certificates');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploaded certificate assets statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const [result] = await pool.query('SELECT 1 AS status, DATABASE() AS database_name, VERSION() AS mysql_version');
    res.status(200).json({
      success: true,
      service: 'campusEvents Backend API',
      status: 'operational',
      timestamp: new Date().toISOString(),
      mysql: {
        connected: true,
        database: result[0].database_name,
        version: result[0].mysql_version
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      service: 'campusEvents Backend API',
      status: 'database_unavailable',
      error: err.code || err.message || 'Database connection failed'
    });
  }
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/clubs', clubsRoutes);
app.use('/api/venues', venuesRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/payments', paymentsRoutes);

// 404 Route Handler
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'NotFound',
    message: `API endpoint '${req.originalUrl}' does not exist.`
  });
});

// Central Error Handler
app.use(errorHandler);

// Start listening
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 campusEvents REST API Server running on port ${PORT}`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🎓 Institution: BMS Institute of Technology & Management`);
    console.log(`====================================================`);
  });
}

module.exports = app;
