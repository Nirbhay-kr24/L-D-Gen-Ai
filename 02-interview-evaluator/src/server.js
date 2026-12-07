import "dotenv/config";
import express from "express";
import interviewRoutes from "./routes/interviewRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

// Handle malformed JSON payloads with HTTP 400.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  return next(err);
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/interview", interviewRoutes);

app.listen(port, () => {
  console.log(`Interview Evaluator listening on port ${port}`);
});
