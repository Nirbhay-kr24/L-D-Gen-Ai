import { invokeTextModel } from "./llm.service.js";
import {
  INTERVIEWER_SYSTEM_PROMPT,
  buildQuestionGenerationPrompt
} from "../prompts/interviewerPrompt.js";
import {
  EVALUATOR_SYSTEM_PROMPT,
  buildAnswerEvaluationPrompt
} from "../prompts/evaluatorPrompt.js";

export async function generatePracticeQuestions(profile, questionCount, rubricType = "conceptual") {
  const userPrompt = buildQuestionGenerationPrompt(profile, questionCount, rubricType);
  return invokeTextModel(INTERVIEWER_SYSTEM_PROMPT, userPrompt);
}

export async function evaluateCandidateAnswer(
  profile,
  question,
  answer,
  rubricType = "conceptual"
) {
  const userPrompt = buildAnswerEvaluationPrompt(profile, question, answer, rubricType);
  return invokeTextModel(EVALUATOR_SYSTEM_PROMPT, userPrompt);
}
