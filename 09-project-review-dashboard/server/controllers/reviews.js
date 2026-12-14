import Review from "../models/Review.js";
import Submission from "../models/Submission.js";
import {
  validateApproveReviewPayload,
  validateObjectId
} from "../services/validation.service.js";

export async function approveReview(req, res) {
  const idCheck = validateObjectId(req.params.id, "reviewId");
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  const validation = validateApproveReviewPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const review = await Review.findById(idCheck.id);
    if (!review) {
      return res.status(404).json({ error: "Review not found." });
    }

    if (review.status === "approved") {
      return res.status(409).json({
        error: "Review has already been approved and cannot be approved again."
      });
    }

    review.finalFeedback = validation.data.finalFeedback;
    review.status = "approved";
    await review.save();

    await Submission.findByIdAndUpdate(review.submissionId, { status: "reviewed" });

    return res.status(200).json(review);
  } catch (error) {
    console.error("Approve Review Error:", error.message);
    return res.status(500).json({ error: "Database error while approving review." });
  }
}
