import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import tutorRoutes from "./routes/tutorRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";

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

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/tutor", tutorRoutes);
app.use("/api/conversations", conversationRoutes);

try {
  await connectDB();
  app.listen(port, () => {
    console.log(`Persistent Tutor API listening on port ${port}`);
  });
} catch (error) {
  console.error("Database startup failed:", error.message);
  process.exit(1);
}
