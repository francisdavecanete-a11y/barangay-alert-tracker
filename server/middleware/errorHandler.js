export function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const message = status === 500 ? "Something went wrong on the server." : err.message;
  res.status(status).json({ error: message, details: err.details || undefined });
}
