/**
 * Express middleware validating POST /expenses/chat payloads.
 */
export function validateExpenseRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Request body must be a JSON object."
    });
  }

  const { prompt, authorizeExpenseWrite } = body;

  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return res.status(400).json({
      error: "prompt is required and must be a non-empty string."
    });
  }

  if (authorizeExpenseWrite !== undefined && typeof authorizeExpenseWrite !== "boolean") {
    return res.status(400).json({
      error: "authorizeExpenseWrite, when provided, must be a boolean."
    });
  }

  req.validatedBody = {
    prompt: prompt.trim(),
    authorizeExpenseWrite: authorizeExpenseWrite === true
  };

  return next();
}
