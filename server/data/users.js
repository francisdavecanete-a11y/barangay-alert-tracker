import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-only-secret-change-me";

export function hashPassword(password) {
  return bcrypt.hashSync(String(password), 10);
}

export function verifyPassword(password, hash) {
  return bcrypt.compareSync(String(password), hash);
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getUserById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) || null;
}

export function getUserByEmail(email) {
  const value = String(email || "").trim().toLowerCase();
  return db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(value) || null;
}

export function createUser({ full_name, email, password, role, purok }) {
  const hash = hashPassword(password);
  const result = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, role, purok, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(full_name, email.toLowerCase(), hash, role, purok, new Date().toISOString());
  return getUserById(result.lastInsertRowid);
}

export function userCount() {
  return Number(db.prepare("SELECT COUNT(*) AS count FROM users").get().count);
}

export function safeUser(user) {
  const { password_hash, ...rest } = user;
  return rest;
}
