import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { generateDraftReview } from "../services/review.service.js";
import {
  validateObjectId,
  validateSubmissionPayload
} from "../services/validation.service.js";

export async function listSubmissions(req, res) {
  try {
    const submissions = await Submission.find()
      .populate("rubricId", "title")
      .sort({ createdAt: -1 });
    return res.status(200).json(submissions);
  } catch (error) {
    console.error("List Submissions Error:", error.message);
    return res.status(500).json({ error: "Database error while listing submissions." });
  }
}

export async function createSubmission(req, res) {
  const validation = validateSubmissionPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { rubricId, projectName, summary, codeExcerpt } = validation.data;

  try {
    const rubricExists = await Rubric.exists({ _id: rubricId });
    if (!rubricExists) {
      return res.status(404).json({ error: "Referenced rubric not found." });
    }

    const submission = await Submission.create({
      rubricId,
      projectName,
      summary,
      codeExcerpt,
      status: "pending"
    });
    const populated = await submission.populate("rubricId", "title");
    return res.status(201).json(populated);
  } catch (error) {
    console.error("Create Submission Error:", error.message);
    return res.status(500).json({ error: "Database error while creating submission." });
  }
}

export async function listSubmissionReviews(req, res) {
  const idCheck = validateObjectId(req.params.id, "submissionId");
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  try {
    const exists = await Submission.exists({ _id: idCheck.id });
    if (!exists) {
      return res.status(404).json({ error: "Submission not found." });
    }

    const reviews = await Review.find({ submissionId: idCheck.id }).sort({ createdAt: -1 });
    return res.status(200).json(reviews);
  } catch (error) {
    console.error("List Submission Reviews Error:", error.message);
    return res.status(500).json({ error: "Database error while loading reviews." });
  }
}

export async function createDraftReview(req, res) {
  const idCheck = validateObjectId(req.params.id, "submissionId");
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  let submission;
  let rubric;
  try {
    submission = await Submission.findById(idCheck.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found." });
    }

    rubric = await Rubric.findById(submission.rubricId);
    if (!rubric) {
      return res.status(404).json({ error: "Associated rubric not found." });
    }
  } catch (error) {
    console.error("Draft Review Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading submission or rubric." });
  }

  let draftFeedback;
  try {
    draftFeedback = await generateDraftReview(rubric, submission);
  } catch (error) {
    console.error("Draft Review Model Error:", error.message);
    return res.status(502).json({ error: "AI service failed to generate draft review." });
  }

  try {
    const review = await Review.create({
      submissionId: submission._id,
      draftFeedback,
      status: "draft"
    });
    return res.status(201).json(review);
  } catch (error) {
    console.error("Save Draft Review Error:", error.message);
    return res.status(500).json({ error: "Database error while saving draft review." });
  }
}
