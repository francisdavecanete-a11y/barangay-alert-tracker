import "dotenv/config";
import { seedDatabase } from "../data/seed.js";

if (seedDatabase({ force: true })) {
  console.log("Database seeded with demo users, alerts, centers, and check-ins.");
} else {
  console.log("Database could not be seeded.");
}
