import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, (req, res) => {
  const rows = req.user.role === "official"
    ? db.prepare("SELECT * FROM checkins ORDER BY created_at DESC, id DESC").all()
    : db.prepare("SELECT * FROM checkins WHERE user_id = ? ORDER BY created_at DESC, id DESC").all(req.user.id);
  res.json({ data: rows });
});

router.post("/", requireAuth, (req, res) => {
  const status = String(req.body.status || "").trim();
  const note = String(req.body.note || "").trim();
  const center_id = req.body.center_id ? Number(req.body.center_id) : null;
  const allowed = ["safe", "needs_help", "evacuated"];
  const errors = {};
  if (!allowed.includes(status)) errors.status = "Status must be safe, needs_help, or evacuated.";
  if (note.length > 280) errors.note = "Note must be 280 characters or less.";
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  const result = db.prepare(`
    INSERT INTO checkins (user_id, user_name, center_id, center_name, status, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, req.user.full_name, center_id, req.body.center_name || null, status, note, new Date().toISOString());
  res.status(201).json(db.prepare("SELECT * FROM checkins WHERE id = ?").get(result.lastInsertRowid));
});

router.delete("/:id", requireAuth, (req, res) => {
  const checkin = db.prepare("SELECT * FROM checkins WHERE id = ?").get(req.params.id);
  if (!checkin) return res.status(404).json({ error: "Check-in not found." });
  if (req.user.role !== "official" && checkin.user_id !== req.user.id) {
    return res.status(403).json({ error: "You can only delete your own check-in." });
  }
  db.prepare("DELETE FROM checkins WHERE id = ?").run(checkin.id);
  res.status(204).send();
});

export default router;
