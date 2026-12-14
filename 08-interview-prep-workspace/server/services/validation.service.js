import mongoose from "mongoose";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const RUBRIC_TYPES = ["conceptual", "coding"];

export function validateObjectId(id, label = "ID") {
  if (typeof id !== "string" || !id.trim() || !mongoose.isValidObjectId(id.trim())) {
    return { valid: false, error: `A valid ${label} is required.` };
  }
  return { valid: true, id: id.trim() };
}

export function validateProfilePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const { role, experienceLevel, topics } = body;

  if (typeof role !== "string" || !role.trim() || role.trim().length > 120) {
    return { valid: false, error: "role is required and must be a non-empty string (max 120 chars)." };
  }

  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
    return {
      valid: false,
      error: `experienceLevel must be one of: ${EXPERIENCE_LEVELS.join(", ")}.`
    };
  }

  if (
    !Array.isArray(topics) ||
    topics.length === 0 ||
    !topics.every((t) => typeof t === "string" && t.trim().length > 0)
  ) {
    return { valid: false, error: "topics must be a non-empty array of non-empty strings." };
  }

  return {
    valid: true,
    data: {
      role: role.trim(),
      experienceLevel,
      topics: topics.map((t) => t.trim())
    }
  };
}

export function validateGeneratePracticePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const idCheck = validateObjectId(body.profileId, "profileId");
  if (!idCheck.valid) {
    return idCheck;
  }

  const { questionCount, rubricType = "conceptual" } = body;
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    return { valid: false, error: "questionCount must be an integer between 1 and 10." };
  }

  if (!RUBRIC_TYPES.includes(rubricType)) {
    return {
      valid: false,
      error: `rubricType, when provided, must be one of: ${RUBRIC_TYPES.join(", ")}.`
    };
  }

  return {
    valid: true,
    data: {
      profileId: idCheck.id,
      questionCount,
      rubricType
    }
  };
}

export function validateReviewAnswerPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const idCheck = validateObjectId(body.profileId, "profileId");
  if (!idCheck.valid) {
    return idCheck;
  }

  const { question, answer, rubricType = "conceptual" } = body;

  if (typeof question !== "string" || !question.trim() || question.trim().length > 5000) {
    return { valid: false, error: "question is required and must be a non-empty string (max 5000 chars)." };
  }

  if (typeof answer !== "string" || !answer.trim() || answer.trim().length > 20000) {
    return { valid: false, error: "answer is required and must be a non-empty string (max 20000 chars)." };
  }

  if (!RUBRIC_TYPES.includes(rubricType)) {
    return {
      valid: false,
      error: `rubricType, when provided, must be one of: ${RUBRIC_TYPES.join(", ")}.`
    };
  }

  return {
    valid: true,
    data: {
      profileId: idCheck.id,
      question: question.trim(),
      answer: answer.trim(),
      rubricType
    }
  };
}
