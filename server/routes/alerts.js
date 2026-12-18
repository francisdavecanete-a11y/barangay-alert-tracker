import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, requireOfficial } from "../middleware/auth.js";

const router = Router();

const allowedHazards = ["typhoon", "flood", "earthquake", "landslide", "fire", "other"];
const allowedSeverity = ["advisory", "watch", "warning", "evacuate"];
const allowedStatus = ["active", "resolved"];

function validateAlert(body) {
  const errors = {};
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const hazard_type = String(body.hazard_type || "").trim();
  const severity = String(body.severity || "").trim();
  const affected_purok = String(body.affected_purok || "").trim();
  const status = String(body.status || "active").trim();

  if (title.length < 5 || title.length > 120) errors.title = "Title must be 5-120 characters.";
  if (description.length < 10 || description.length > 1000) errors.description = "Description must be 10-1000 characters.";
  if (!allowedHazards.includes(hazard_type)) errors.hazard_type = "Select a valid hazard type.";
  if (!allowedSeverity.includes(severity)) errors.severity = "Select a valid severity level.";
  if (!affected_purok) errors.affected_purok = "Affected purok is required.";
  if (!allowedStatus.includes(status)) errors.status = "Status must be active or resolved.";

  return { errors, data: { title, description, hazard_type, severity, affected_purok, status } };
}

function buildFilter(query) {
  const clauses = [];
  const params = [];
  const { severity, hazard, purok, q, status } = query;
  if (severity) { clauses.push("severity = ?"); params.push(String(severity)); }
  if (hazard) { clauses.push("hazard_type = ?"); params.push(String(hazard)); }
  if (status) { clauses.push("status = ?"); params.push(String(status)); }
  if (purok) { clauses.push("LOWER(affected_purok) LIKE ?"); params.push(`%${String(purok).toLowerCase()}%`); }
  if (q) {
    const term = `%${String(q).toLowerCase()}%`;
    clauses.push("(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(affected_purok) LIKE ?)");
    params.push(term, term, term);
  }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

router.get("/", (req, res) => {
  const { page = "1", limit = "10" } = req.query;
  const { where, params } = buildFilter(req.query);
  const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM alerts ${where}`).get(...params).count);
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
  const rows = db.prepare(`
    SELECT * FROM alerts ${where}
    ORDER BY created_at DESC, id DESC
    LIMIT ? OFFSET ?
  `).all(...params, limitNum, (pageNum - 1) * limitNum);
  res.json({ data: rows, total, page: pageNum, limit: limitNum });
});

router.get("/:id", (req, res) => {
  const alert = db.prepare("SELECT * FROM alerts WHERE id = ?").get(req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found." });
  res.json(alert);
});

router.post("/", requireAuth, (req, res) => {
  const { errors, data } = validateAlert(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO alerts (title, description, hazard_type, severity, affected_purok, status, verified, author_id, author_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(data.title, data.description, data.hazard_type, data.severity, data.affected_purok, data.status, req.user.role === "official" ? 1 : 0, req.user.id, req.user.full_name, now, now);
  res.status(201).json(db.prepare("SELECT * FROM alerts WHERE id = ?").get(result.lastInsertRowid));
});

router.put("/:id", requireOfficial, (req, res) => {
  const alert = db.prepare("SELECT * FROM alerts WHERE id = ?").get(req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found." });
  const { errors, data } = validateAlert(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  db.prepare(`
    UPDATE alerts SET title = ?, description = ?, hazard_type = ?, severity = ?, affected_purok = ?, status = ?, updated_at = ?
    WHERE id = ?
  `).run(data.title, data.description, data.hazard_type, data.severity, data.affected_purok, data.status, new Date().toISOString(), alert.id);
  res.json(db.prepare("SELECT * FROM alerts WHERE id = ?").get(alert.id));
});

router.patch("/:id/verify", requireOfficial, (req, res) => {
  const alert = db.prepare("SELECT * FROM alerts WHERE id = ?").get(req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found." });
  db.prepare("UPDATE alerts SET verified = ?, updated_at = ? WHERE id = ?").run(req.body.verified ? 1 : 0, new Date().toISOString(), alert.id);
  res.json(db.prepare("SELECT * FROM alerts WHERE id = ?").get(alert.id));
});

router.patch("/:id/status", requireOfficial, (req, res) => {
  const alert = db.prepare("SELECT * FROM alerts WHERE id = ?").get(req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found." });
  const status = String(req.body.status || "").trim();
  if (!allowedStatus.includes(status)) return res.status(400).json({ error: "Status must be active or resolved." });
  db.prepare("UPDATE alerts SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), alert.id);
  res.json(db.prepare("SELECT * FROM alerts WHERE id = ?").get(alert.id));
});

router.delete("/:id", requireOfficial, (req, res) => {
  const result = db.prepare("DELETE FROM alerts WHERE id = ?").run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: "Alert not found." });
  res.status(204).send();
});

export default router;
