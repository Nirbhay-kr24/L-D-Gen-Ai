import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";

await connectDB();

const rubric = await Rubric.create({
  title: "Express & Mongoose API Rubric",
  assignmentInstructions:
    "Review the synthetic project summary and code excerpt against all four criteria. Flag missing evidence explicitly.",
  criteria: [
    { name: "Functionality", description: "Core endpoints and business logic match the specification." },
    { name: "Validation", description: "Request payloads and IDs are validated before writes." },
    { name: "Error handling", description: "Returns clear 400/404/500 responses without leaking internals." },
    { name: "Code organization", description: "Clean separation of routes, controllers, models, and services." }
  ]
});

const submission = await Submission.create({
  rubricId: rubric._id,
  projectName: "Synthetic Notes API",
  summary: "Built POST and GET endpoints for notes using Express and Mongoose.",
  codeExcerpt: [
    "export async function createNote(req, res) {",
    "  const { title } = req.body;",
    "  if (!title) return res.status(400).json({ error: 'Title required' });",
    "  const note = await Note.create({ title });",
    "  return res.status(201).json(note);",
    "}"
  ].join("\n"),
  status: "pending"
});

console.log("Seeded mock Rubric:", String(rubric._id));
console.log("Seeded synthetic Submission:", String(submission._id));

await mongoose.disconnect();
