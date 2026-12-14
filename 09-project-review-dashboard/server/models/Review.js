import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true
    },
    draftFeedback: { type: String, required: true, trim: true, maxlength: 50000 },
    finalFeedback: { type: String, trim: true, maxlength: 50000 },
    status: {
      type: String,
      enum: ["draft", "approved"],
      default: "draft"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Review", schema);
