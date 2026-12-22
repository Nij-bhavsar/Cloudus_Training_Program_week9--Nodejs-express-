const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    message: statusCode === 500
      ? "Internal Server Error"
      : err.message
  });
};

module.exports = errorHandler;
