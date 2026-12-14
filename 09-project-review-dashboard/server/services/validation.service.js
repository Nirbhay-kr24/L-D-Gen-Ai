import mongoose from "mongoose";

export const MAX_SUMMARY_LENGTH = 10000;
export const MAX_CODE_LENGTH = 30000;
export const MAX_FEEDBACK_LENGTH = 50000;

export function validateObjectId(id, label = "ID") {
  if (typeof id !== "string" || !id.trim() || !mongoose.isValidObjectId(id.trim())) {
    return { valid: false, error: `A valid ${label} is required.` };
  }
  return { valid: true, id: id.trim() };
}

export function validateRubricPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const { title, criteria, assignmentInstructions } = body;

  if (typeof title !== "string" || !title.trim() || title.trim().length > 150) {
    return { valid: false, error: "title is required and must be a non-empty string (max 150 chars)." };
  }

  if (
    typeof assignmentInstructions !== "string" ||
    !assignmentInstructions.trim() ||
    assignmentInstructions.trim().length > 5000
  ) {
    return {
      valid: false,
      error: "assignmentInstructions is required and must be a non-empty string (max 5000 chars)."
    };
  }

  if (!Array.isArray(criteria) || criteria.length === 0) {
    return { valid: false, error: "criteria must be a non-empty array of { name, description }." };
  }

  const normalizedCriteria = [];
  for (const item of criteria) {
    if (!item || typeof item !== "object") {
      return { valid: false, error: "Each criterion must be an object with name and description." };
    }
    if (typeof item.name !== "string" || !item.name.trim() || item.name.trim().length > 120) {
      return { valid: false, error: "Each criterion requires a non-empty name (max 120 chars)." };
    }
    if (
      typeof item.description !== "string" ||
      !item.description.trim() ||
      item.description.trim().length > 1000
    ) {
      return {
        valid: false,
        error: "Each criterion requires a non-empty description (max 1000 chars)."
      };
    }
    normalizedCriteria.push({
      name: item.name.trim(),
      description: item.description.trim()
    });
  }

  return {
    valid: true,
    data: {
      title: title.trim(),
      criteria: normalizedCriteria,
      assignmentInstructions: assignmentInstructions.trim()
    }
  };
}

export function validateSubmissionPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const idCheck = validateObjectId(body.rubricId, "rubricId");
  if (!idCheck.valid) {
    return idCheck;
  }

  const { projectName, summary, codeExcerpt = "" } = body;

  if (typeof projectName !== "string" || !projectName.trim() || projectName.trim().length > 150) {
    return {
      valid: false,
      error: "projectName is required and must be a non-empty string (max 150 chars)."
    };
  }

  if (
    typeof summary !== "string" ||
    !summary.trim() ||
    summary.trim().length > MAX_SUMMARY_LENGTH
  ) {
    return {
      valid: false,
      error: `summary is required and must be a non-empty string (max ${MAX_SUMMARY_LENGTH} chars).`
    };
  }

  if (typeof codeExcerpt !== "string" || codeExcerpt.length > MAX_CODE_LENGTH) {
    return {
      valid: false,
      error: `codeExcerpt must be a string (max ${MAX_CODE_LENGTH} chars).`
    };
  }

  return {
    valid: true,
    data: {
      rubricId: idCheck.id,
      projectName: projectName.trim(),
      summary: summary.trim(),
      codeExcerpt: codeExcerpt.trim()
    }
  };
}

export function validateApproveReviewPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const { finalFeedback } = body;
  if (
    typeof finalFeedback !== "string" ||
    !finalFeedback.trim() ||
    finalFeedback.trim().length > MAX_FEEDBACK_LENGTH
  ) {
    return {
      valid: false,
      error: `finalFeedback is required and must be a non-empty string (max ${MAX_FEEDBACK_LENGTH} chars).`
    };
  }

  return {
    valid: true,
    data: {
      finalFeedback: finalFeedback.trim()
    }
  };
}
