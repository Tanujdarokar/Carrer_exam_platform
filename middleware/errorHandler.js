const errorHandler = (err, req, res, next) => {
  console.error('[Unhandled Server Error]', err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    statusCode: statusCode,
    message: err.message || 'Internal server error occurred.',
    errors: err.errors || []
  });
};

module.exports = errorHandler;

