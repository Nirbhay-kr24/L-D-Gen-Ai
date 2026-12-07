function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Express middleware validating POST /interview/evaluate payloads.
 */
export function validateEvaluateRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Request body must be a JSON object."
    });
  }

  const { topic, difficulty, question, candidateAnswer, referenceAnswer } = body;

  const requiredFields = [
    ["topic", topic],
    ["difficulty", difficulty],
    ["question", question],
    ["candidateAnswer", candidateAnswer]
  ];

  for (const [fieldName, value] of requiredFields) {
    if (!isNonEmptyString(value)) {
      return res.status(400).json({
        error: `${fieldName} is required and must be a non-empty string.`
      });
    }
  }

  if (referenceAnswer !== undefined && !isNonEmptyString(referenceAnswer)) {
    return res.status(400).json({
      error: "referenceAnswer, when provided, must be a non-empty string."
    });
  }

  req.validatedBody = {
    topic: topic.trim(),
    difficulty: difficulty.trim(),
    question: question.trim(),
    candidateAnswer: candidateAnswer.trim(),
    ...(referenceAnswer !== undefined ? { referenceAnswer: referenceAnswer.trim() } : {})
  };

  return next();
}
