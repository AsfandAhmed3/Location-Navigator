function errorHandler(err, _req, res, _next) {
  console.error('[Error]', err.message);

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'CORS policy blocked this request.' });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier format.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate record already exists.' });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: statusCode === 500 ? 'Internal server error.' : err.message,
  });
}

module.exports = { errorHandler };
