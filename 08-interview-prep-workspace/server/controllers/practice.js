import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import {
  evaluateCandidateAnswer,
  generatePracticeQuestions
} from "../services/interview.service.js";
import {
  validateGeneratePracticePayload,
  validateReviewAnswerPayload
} from "../services/validation.service.js";

export async function generatePractice(req, res) {
  const validation = validateGeneratePracticePayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { profileId, questionCount, rubricType } = validation.data;

  let profile;
  try {
    profile = await InterviewProfile.findById(profileId);
  } catch (error) {
    console.error("Generate Practice Profile Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading profile." });
  }

  if (!profile) {
    return res.status(404).json({ error: "Interview profile not found." });
  }

  let questionsText;
  try {
    questionsText = await generatePracticeQuestions(profile, questionCount, rubricType);
  } catch (error) {
    console.error("Question Generation Model Error:", error.message);
    return res.status(502).json({ error: "AI service failed to generate practice questions." });
  }

  try {
    const practiceSet = await PracticeSet.create({
      profileId: profile._id,
      questionCount,
      rubricType,
      questionsText
    });
    return res.status(201).json(practiceSet);
  } catch (error) {
    console.error("Save Practice Set Error:", error.message);
    return res.status(500).json({ error: "Database error while saving practice set." });
  }
}

export async function reviewPracticeAnswer(req, res) {
  const validation = validateReviewAnswerPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { profileId, question, answer, rubricType } = validation.data;

  let profile;
  try {
    profile = await InterviewProfile.findById(profileId);
  } catch (error) {
    console.error("Review Answer Profile Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading profile." });
  }

  if (!profile) {
    return res.status(404).json({ error: "Interview profile not found." });
  }

  let feedback;
  try {
    feedback = await evaluateCandidateAnswer(profile, question, answer, rubricType);
  } catch (error) {
    console.error("Answer Evaluation Model Error:", error.message);
    return res.status(502).json({ error: "AI service failed to evaluate answer." });
  }

  try {
    const review = await AnswerReview.create({
      profileId: profile._id,
      question,
      answer,
      rubricType,
      feedback
    });
    return res.status(201).json(review);
  } catch (error) {
    console.error("Save Answer Review Error:", error.message);
    return res.status(500).json({ error: "Database error while saving answer review." });
  }
}
