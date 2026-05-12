const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, _next) => {
  // Mongoose: invalid ObjectId format
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format' });
  }

  // Mongoose: schema validation failure
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return res.status(400).json({ message });
  }

  // Mongoose: duplicate key (e.g. unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(400).json({ message: `${field} is already in use` });
  }

  // JWT: token malformed or signature invalid
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token' });
  }

  // JWT: token expired
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token has expired' });
  }

  // Multer: built-in errors (file size limit, unexpected field, etc.)
  if (err.name === 'MulterError') {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'File is too large',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
    };
    const message = multerMessages[err.code] || 'File upload error';
    return res.status(400).json({ message });
  }

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
};

module.exports = {
  notFound,
  errorHandler,
};
