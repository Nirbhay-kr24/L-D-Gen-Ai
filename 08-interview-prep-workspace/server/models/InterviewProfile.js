import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 120 },
    experienceLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true
    },
    topics: {
      type: [String],
      required: true,
      validate: {
        validator: (v) =>
          Array.isArray(v) && v.length > 0 && v.every((t) => typeof t === "string" && t.trim().length > 0),
        message: "topics must be a non-empty array of non-empty strings."
      }
    }
  },
  { timestamps: true }
);

export default mongoose.model("InterviewProfile", schema);
