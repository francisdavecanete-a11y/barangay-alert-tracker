import { Router } from "express";
import { db } from "../db.js";
import { requireOfficial } from "../middleware/auth.js";

const router = Router();

function capacityStatus(c) {
  const pct = c.capacity === 0 ? 100 : (c.current_occupants / c.capacity) * 100;
  if (pct >= 100) return "Full";
  if (pct >= 70) return "Filling up";
  return "Available";
}

function withCapacity(center) {
  return {
    ...center,
    capacity_status: capacityStatus(center),
    occupancy_percent: Math.round((center.current_occupants / center.capacity) * 100)
  };
}

function validateCenter(body) {
  const errors = {};
  const name = String(body.name || "").trim();
  const address_purok = String(body.address_purok || "").trim();
  const capacity = Number(body.capacity);
  const current_occupants = Number(body.current_occupants);
  const contact_number = String(body.contact_number || "").trim();
  const relief_fund_php = Number(body.relief_fund_php);
  const status_note = String(body.status_note || "").trim();
  if (name.length < 3) errors.name = "Center name is required.";
  if (!address_purok) errors.address_purok = "Address/purok is required.";
  if (!Number.isFinite(capacity) || capacity <= 0) errors.capacity = "Capacity must be greater than 0.";
  if (!Number.isFinite(current_occupants) || current_occupants < 0 || current_occupants > capacity) errors.current_occupants = "Occupants must be between 0 and capacity.";
  if (!/^(09|\+639)\d{9}$|^(0\d{1,2})-?\d{3}-?\d{4}$/.test(contact_number)) errors.contact_number = "Enter a valid PH contact number (e.g., 0917-123-4567).";
  if (!Number.isFinite(relief_fund_php) || relief_fund_php < 0) errors.relief_fund_php = "Relief fund must be 0 or more.";
  return { errors, data: { name, address_purok, capacity, current_occupants, contact_number, relief_fund_php, status_note } };
}

router.get("/", (req, res) => {
  const { purok } = req.query;
  const rows = purok
    ? db.prepare("SELECT * FROM centers WHERE LOWER(address_purok) LIKE ? ORDER BY id").all(`%${String(purok).toLowerCase()}%`)
    : db.prepare("SELECT * FROM centers ORDER BY id").all();
  res.json({ data: rows.map(withCapacity) });
});

router.get("/:id", (req, res) => {
  const center = db.prepare("SELECT * FROM centers WHERE id = ?").get(req.params.id);
  if (!center) return res.status(404).json({ error: "Evacuation center not found." });
  res.json(withCapacity(center));
});

router.post("/", requireOfficial, (req, res) => {
  const { errors, data } = validateCenter(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  const result = db.prepare(`
    INSERT INTO centers (name, address_purok, capacity, current_occupants, contact_number, relief_fund_php, status_note, managed_by, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(data.name, data.address_purok, data.capacity, data.current_occupants, data.contact_number, data.relief_fund_php, data.status_note, req.user.id, new Date().toISOString());
  res.status(201).json(withCapacity(db.prepare("SELECT * FROM centers WHERE id = ?").get(result.lastInsertRowid)));
});

router.put("/:id", requireOfficial, (req, res) => {
  const center = db.prepare("SELECT * FROM centers WHERE id = ?").get(req.params.id);
  if (!center) return res.status(404).json({ error: "Evacuation center not found." });
  const { errors, data } = validateCenter(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  db.prepare(`
    UPDATE centers SET name = ?, address_purok = ?, capacity = ?, current_occupants = ?, contact_number = ?, relief_fund_php = ?, status_note = ?, updated_at = ?
    WHERE id = ?
  `).run(data.name, data.address_purok, data.capacity, data.current_occupants, data.contact_number, data.relief_fund_php, data.status_note, new Date().toISOString(), center.id);
  res.json(withCapacity(db.prepare("SELECT * FROM centers WHERE id = ?").get(center.id)));
});

router.delete("/:id", requireOfficial, (req, res) => {
  const result = db.prepare("DELETE FROM centers WHERE id = ?").run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: "Evacuation center not found." });
  res.status(204).send();
});

export default router;
