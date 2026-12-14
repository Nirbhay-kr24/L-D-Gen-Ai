import { invokeTextModel } from "./llm.service.js";
import {
  REVIEW_SYSTEM_PROMPT,
  buildSubmissionReviewPrompt
} from "../prompts/reviewPrompt.js";

export async function generateDraftReview(rubric, submission) {
  const userPrompt = buildSubmissionReviewPrompt(rubric, submission);
  return invokeTextModel(REVIEW_SYSTEM_PROMPT, userPrompt);
}
