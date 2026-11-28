// Centralized Error Handling Middleware
const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  // MySQL specific errors
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      error: 'Conflict',
      message: 'A record with duplicate unique identifier already exists.',
      details: err.sqlMessage
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      error: 'Foreign Key Violation',
      message: 'Referenced entity does not exist.',
      details: err.sqlMessage
    });
  }

  if (err.sqlState === '45000') {
    // Custom database trigger signal
    return res.status(400).json({
      success: false,
      error: 'Business Rule Violation',
      message: err.sqlMessage || err.message
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: err.name || 'ServerError',
    message: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
