import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import StudyGoal from "../models/StudyGoal.js";

const deadline = new Date();
deadline.setUTCHours(0, 0, 0, 0);
deadline.setUTCDate(deadline.getUTCDate() + 4);

await connectDB();

const goal = await StudyGoal.create({
  subject: "React",
  topics: ["Hooks", "Routing", "Redux"],
  deadline,
  hoursPerDay: 1.5,
  proficiency: "Beginner"
});

console.log("Seeded React StudyGoal:", {
  id: String(goal._id),
  subject: goal.subject,
  topics: goal.topics,
  deadline: goal.deadline.toISOString(),
  hoursPerDay: goal.hoursPerDay,
  proficiency: goal.proficiency
});

await mongoose.disconnect();
