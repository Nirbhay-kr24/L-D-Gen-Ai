import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import InterviewProfile from "../models/InterviewProfile.js";

await connectDB();

const created = await InterviewProfile.insertMany([
  {
    role: "Frontend Developer",
    experienceLevel: "Intermediate",
    topics: ["JavaScript", "React", "browser APIs"]
  },
  {
    role: "Backend Engineer",
    experienceLevel: "Advanced",
    topics: ["Node.js", "Distributed Systems", "MongoDB"]
  }
]);

console.log(
  "Seeded InterviewProfiles:",
  created.map((p) => ({
    id: String(p._id),
    role: p.role,
    experienceLevel: p.experienceLevel,
    topics: p.topics
  }))
);

await mongoose.disconnect();
