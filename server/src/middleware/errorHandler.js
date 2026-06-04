/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('API Error:', {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method
  });

  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      status: statusCode,
      // Only include stack trace in non-production environments
      stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
    }
  });
};

module.exports = errorHandler;
