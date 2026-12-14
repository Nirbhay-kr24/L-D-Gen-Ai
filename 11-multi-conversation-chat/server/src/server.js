import "dotenv/config";
import express from "express";
import cors from "cors";
import tutorRoutes from "./routes/tutorRoutes.js";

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

app.listen(port, () => {
  console.log(`Multi-Conversation Chat API listening on port ${port}`);
});
