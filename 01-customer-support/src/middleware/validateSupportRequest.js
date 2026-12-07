import { ALLOWED_TONES } from "../config/policies.js";

/**
 * Validates that a value is a non-empty string after trimming.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Express middleware validating POST /support/reply request payloads.
 */
export function validateSupportRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Request body must be a JSON object."
    });
  }

  const { customerName, complaint, tone } = body;

  if (!isNonEmptyString(customerName)) {
    return res.status(400).json({
      error: "customerName is required and must be a non-empty string."
    });
  }

  if (!isNonEmptyString(complaint)) {
    return res.status(400).json({
      error: "complaint is required and must be a non-empty string."
    });
  }

  if (!isNonEmptyString(tone)) {
    return res.status(400).json({
      error: "tone is required and must be a non-empty string."
    });
  }

  const normalizedTone = tone.trim().toLowerCase();
  if (!ALLOWED_TONES.includes(normalizedTone)) {
    return res.status(400).json({
      error: `tone must be one of: ${ALLOWED_TONES.join(", ")}.`
    });
  }

  req.validatedBody = {
    customerName: customerName.trim(),
    complaint: complaint.trim(),
    tone: normalizedTone
  };

  return next();
}
