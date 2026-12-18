import "dotenv/config";
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || "server/db/barangay.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('resident', 'official')),
    purok TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    hazard_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    affected_purok TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    verified INTEGER NOT NULL DEFAULT 0,
    author_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (author_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS centers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address_purok TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    current_occupants INTEGER NOT NULL,
    contact_number TEXT NOT NULL,
    relief_fund_php REAL NOT NULL,
    status_note TEXT NOT NULL DEFAULT '',
    managed_by INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (managed_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    user_name TEXT NOT NULL,
    center_id INTEGER,
    center_name TEXT,
    status TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (center_id) REFERENCES centers(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON checkins(user_id);
`);
