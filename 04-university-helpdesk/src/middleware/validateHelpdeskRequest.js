/**
 * Express middleware validating POST /helpdesk/chat payloads.
 */
export function validateHelpdeskRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Request body must be a JSON object."
    });
  }

  const { prompt } = body;
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return res.status(400).json({
      error: "prompt is required and must be a non-empty string."
    });
  }

  req.validatedBody = {
    prompt: prompt.trim()
  };

  return next();
}
