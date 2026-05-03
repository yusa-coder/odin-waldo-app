export function errorHandler(err, req, res, next) {
  console.error(`[${req.method}] ${req.path}`, err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
}

// Wraps async route handlers so they don't need try/catch in every controller
export function asyncWrap(fn) {
  return (req, res, next) => fn(req, res, next).catch(next);
}