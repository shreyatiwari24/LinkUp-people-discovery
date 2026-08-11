const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error for developers
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // Handle Mongoose duplicate key error
  if (err.code === 11000) {
    const value = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/)[0] : 'Duplicate field value';
    err.message = `${value} already exists. Please use another value!`;
    err.statusCode = 400;
  }

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(el => el.message);
    err.message = `Invalid input data. ${errors.join('. ')}`;
    err.statusCode = 400;
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    err.message = 'Invalid token. Please log in again!';
    err.statusCode = 401;
  }
  
  if (err.name === 'TokenExpiredError') {
    err.message = 'Your token has expired! Please log in again.';
    err.statusCode = 401;
  }

  // Send response
  res.status(err.statusCode).json({
    success: false,
    message: err.message || 'Something went wrong'
  });
};

module.exports = errorHandler;
