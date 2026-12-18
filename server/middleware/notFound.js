export function notFound(req, res, next) {
  if (req.originalUrl.startsWith("/api")) {
    return res.status(404).json({ error: "Endpoint not found." });
  }
  // For front-end routes, let static 404 be simple.
  return res.status(404).json({ error: "Not found." });
}
