import { getUserById, verifyToken } from "../data/users.js";

export function attachUser(req, _res, next) {
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  const payload = match ? verifyToken(match[1]) : null;
  req.user = payload ? getUserById(payload.sub) : null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Log in to continue." });
  next();
}

export function requireOfficial(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Log in to continue." });
  if (req.user.role !== "official") return res.status(403).json({ error: "Only barangay officials can do this." });
  next();
}
