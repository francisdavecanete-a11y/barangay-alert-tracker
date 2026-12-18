import { Router } from "express";
import { createUser, getUserByEmail, safeUser, signToken, verifyPassword } from "../data/users.js";

const router = Router();

router.post("/register", (req, res) => {
  const full_name = String(req.body.full_name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const purok = String(req.body.purok || "").trim();
  const errors = {};
  if (full_name.length < 2) errors.full_name = "Full name is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (!purok) errors.purok = "Purok is required.";
  if (getUserByEmail(email)) errors.email = "Email is already registered.";
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed.", details: errors });
  const user = createUser({ full_name, email, password, role: "resident", purok });
  res.status(201).json({ token: signToken(user), user: safeUser(user) });
});

router.post("/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) return res.status(401).json({ error: "Invalid credentials." });
  res.json({ token: signToken(user), user: safeUser(user) });
});

router.post("/logout", (_req, res) => res.json({ message: "Logged out." }));

router.get("/me", (req, res) => {
  if (!req.user) return res.status(401).json({ error: "Not authenticated." });
  res.json({ user: safeUser(req.user) });
});

export default router;
