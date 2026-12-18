import "dotenv/config";
import app from "./app.js";
import { seedDatabase } from "./data/seed.js";

seedDatabase();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Barangay Alert & Evacuation Tracker running at http://localhost:${PORT}`);
});
