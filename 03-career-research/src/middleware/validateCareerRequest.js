function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Express middleware validating POST /career/analyze payloads.
 */
export function validateCareerRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Request body must be a JSON object."
    });
  }

  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = body;

  if (!isNonEmptyString(targetRole)) {
    return res.status(400).json({
      error: "targetRole is required and must be a non-empty string."
    });
  }

  if (!isNonEmptyString(experienceLevel)) {
    return res.status(400).json({
      error: "experienceLevel is required and must be a non-empty string."
    });
  }

  if (!isNonEmptyString(location)) {
    return res.status(400).json({
      error: "location is required and must be a non-empty string."
    });
  }

  if (!Array.isArray(currentSkills) || !currentSkills.every(isNonEmptyString)) {
    return res.status(400).json({
      error: "currentSkills is required and must be an array of non-empty strings (an empty array is allowed)."
    });
  }

  if (
    weeksAvailable !== undefined &&
    (!Number.isInteger(weeksAvailable) || weeksAvailable < 1 || weeksAvailable > 52)
  ) {
    return res.status(400).json({
      error: "weeksAvailable, when provided, must be an integer between 1 and 52."
    });
  }

  req.validatedBody = {
    targetRole: targetRole.trim(),
    currentSkills: currentSkills.map((skill) => skill.trim()),
    experienceLevel: experienceLevel.trim(),
    location: location.trim(),
    ...(weeksAvailable !== undefined ? { weeksAvailable } : {})
  };

  return next();
}
