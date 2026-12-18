import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import alertsRouter from "./routes/alerts.js";
import centersRouter from "./routes/centers.js";
import checkinsRouter from "./routes/checkins.js";
import authRouter from "./routes/auth.js";
import { cors } from "./middleware/cors.js";
import { attachUser } from "./middleware/auth.js";
import { requestLogger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 1) Local CORS lets VS Code Live Server call this API during development.
app.use(cors);
// 2) Body parser first so req.body is available to routes/validation.
app.use(express.json());
// 3) Logger early to record every request (including bad ones).
app.use(requestLogger);
app.use(attachUser);

// 4) This project is deployed as one app: API + front end on the same port.
app.use(express.static(path.join(__dirname, "../src")));
app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "../src/index.html")));

// 5) API routes grouped by resource.
app.use("/api/auth", authRouter);
app.use("/api/alerts", alertsRouter);
app.use("/api/centers", centersRouter);
app.use("/api/checkins", checkinsRouter);

// 6) 404 for unknown API/static requests (after routes).
app.use(notFound);
// 7) Central error handler LAST so it catches errors from all above.
app.use(errorHandler);

export default app;
