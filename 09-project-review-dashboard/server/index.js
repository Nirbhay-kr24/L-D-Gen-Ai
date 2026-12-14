import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import rubricsRouter from "./routes/rubrics.js";
import submissionsRouter from "./routes/submissions.js";
import reviewsRouter from "./routes/reviews.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  return next(err);
});

app.get("/", (req, res) => {
  res.json({ message: "ReviewPilot AI API is running" });
});

app.use("/api/rubrics", rubricsRouter);
app.use("/api/submissions", submissionsRouter);
app.use("/api/reviews", reviewsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  console.error("Unhandled Server Error:", err.message);
  return res.status(500).json({ error: "Server error" });
});

try {
  await connectDB();
  app.listen(port, () => {
    console.log(`ReviewPilot API listening on port ${port}`);
  });
} catch (error) {
  console.error("Database startup failed:", error.message);
  process.exit(1);
}
