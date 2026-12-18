import { db } from "../db.js";
import { createUser, userCount } from "./users.js";

export function seedDatabase({ force = false } = {}) {
  if (!force && userCount() > 0) return false;

  db.exec(`
    DELETE FROM checkins;
    DELETE FROM alerts;
    DELETE FROM centers;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);

  const official = createUser({ full_name: "MDRRMO Official", email: "official@mati.gov.ph", password: "Official123!", role: "official", purok: "Barangay Central" });
  const juan = createUser({ full_name: "Juan Dela Cruz", email: "juan@example.com", password: "Resident123!", role: "resident", purok: "Purok 2, Barangay Matiao" });
  const maria = createUser({ full_name: "Maria Santos", email: "maria@example.com", password: "Maria12345", role: "resident", purok: "Purok 2, Barangay Matiao" });

  const insertAlert = db.prepare(`
    INSERT INTO alerts (title, description, hazard_type, severity, affected_purok, status, verified, author_id, author_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAlert.run("Flash Flood Warning along Matiao River", "Heavy rain from a localized thunderstorm has caused the Matiao River to rise. Residents in low-lying areas should prepare to evacuate and avoid crossing flooded roads.", "flood", "warning", "Purok 2, Barangay Matiao", "active", 1, official.id, "Barangay Official", "2026-05-10T08:30:00Z", "2026-05-10T08:30:00Z");
  insertAlert.run("Typhoon Watch: Prepare Go-Bags", "A tropical depression is approaching Davao Oriental. Residents of coastal puroks are advised to monitor updates, secure homes, and prepare go-bags with food, water, and medicines.", "typhoon", "watch", "Purok 1, Barangay Dahican", "active", 1, official.id, "Barangay Official", "2026-05-09T14:00:00Z", "2026-05-09T14:00:00Z");
  insertAlert.run("Landslide Advisory near Purok 5 Slope", "Cracks observed on the hillside after days of rain. Residents near the slope should stay alert and report ground movement to barangay officials.", "landslide", "advisory", "Purok 5, Barangay Don Mariano Marcos", "active", 0, juan.id, "Juan Dela Cruz", "2026-05-11T02:15:00Z", "2026-05-11T02:15:00Z");

  const insertCenter = db.prepare(`
    INSERT INTO centers (name, address_purok, capacity, current_occupants, contact_number, relief_fund_php, status_note, managed_by, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCenter.run("Mati City National High School Gym", "Purok 3, Barangay Central", 250, 80, "0917-123-4567", 150000, "Open", official.id, "2026-05-10T06:00:00Z");
  insertCenter.run("Barangay Dahican Covered Court", "Purok 1, Barangay Dahican", 120, 110, "0928-555-2211", 75000, "Open - near full", official.id, "2026-05-10T07:00:00Z");
  insertCenter.run("Don Mariano Marcos Elementary School", "Purok 5, Barangay Don Mariano Marcos", 180, 180, "0916-444-8899", 50000, "Full", official.id, "2026-05-10T07:30:00Z");

  const insertCheckin = db.prepare(`
    INSERT INTO checkins (user_id, user_name, center_id, center_name, status, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertCheckin.run(juan.id, juan.full_name, 1, "Mati City National High School Gym", "evacuated", "Family of 4, arrived safely.", "2026-05-10T09:00:00Z");
  insertCheckin.run(maria.id, maria.full_name, null, null, "safe", "At home in Purok 2, Matiao. All safe.", "2026-05-10T09:15:00Z");

  return true;
}
