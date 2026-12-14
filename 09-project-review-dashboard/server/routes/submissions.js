import { Router } from "express";
import {
  createDraftReview,
  createSubmission,
  listSubmissionReviews,
  listSubmissions
} from "../controllers/submissions.js";

const router = Router();
router.route("/").get(listSubmissions).post(createSubmission);
router.route("/:id/reviews").get(listSubmissionReviews).post(createDraftReview);

export default router;
