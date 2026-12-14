import mongoose from "mongoose";

export const MAX_AI_PLAN_DAYS = 30;
export const MAX_GENERATED_PLAN_LENGTH = 50000;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Calculates inclusive UTC calendar days between `now` and `deadlineInput`,
 * and derives the total available study hours from `hoursPerDay`.
 * Throws an Error with `statusCode = 400` if the deadline is invalid, in the past, or exceeds 30 days.
 */
export function calculateStudyBudget(deadlineInput, hoursPerDay, now = new Date()) {
  const parsedDeadline = new Date(deadlineInput);
  if (Number.isNaN(parsedDeadline.getTime())) {
    const err = new Error("Study goal has an invalid deadline");
    err.statusCode = 400;
    throw err;
  }

  if (typeof hoursPerDay !== "number" || !Number.isFinite(hoursPerDay) || hoursPerDay <= 0) {
    const err = new Error("Study goal has an invalid hoursPerDay value");
    err.statusCode = 400;
    throw err;
  }

  const todayUTC = new Date(now);
  todayUTC.setUTCHours(0, 0, 0, 0);

  const deadlineUTC = new Date(parsedDeadline);
  deadlineUTC.setUTCHours(0, 0, 0, 0);

  const days = Math.round((deadlineUTC - todayUTC) / MS_PER_DAY) + 1;

  if (days <= 0) {
    const err = new Error("Study goal deadline has already passed");
    err.statusCode = 400;
    throw err;
  }

  if (days > MAX_AI_PLAN_DAYS) {
    const err = new Error(`AI plans currently support up to ${MAX_AI_PLAN_DAYS} days`);
    err.statusCode = 400;
    throw err;
  }

  const availableHours = Number((days * hoursPerDay).toFixed(2));
  return { days, availableHours };
}

/**
 * Validates `goalId` as a non-empty valid MongoDB ObjectId string.
 */
export function validateGoalId(goalId) {
  if (typeof goalId !== "string" || !goalId.trim() || !mongoose.isValidObjectId(goalId.trim())) {
    return { valid: false, error: "A valid goal ID is required" };
  }
  return { valid: true, goalId: goalId.trim() };
}

/**
 * Validates the payload for POST /api/plans/confirm.
 */
export function validateConfirmPlanPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object" };
  }

  const idCheck = validateGoalId(body.goalId);
  if (!idCheck.valid) {
    return idCheck;
  }

  if (typeof body.goalVersion !== "string" || !body.goalVersion.trim()) {
    return { valid: false, error: "goalVersion is required" };
  }

  if (typeof body.generatedPlan !== "string" || !body.generatedPlan.trim()) {
    return { valid: false, error: "generatedPlan must be a non-empty string" };
  }

  const trimmedPlan = body.generatedPlan.trim();
  if (trimmedPlan.length > MAX_GENERATED_PLAN_LENGTH) {
    return {
      valid: false,
      error: `generatedPlan cannot exceed ${MAX_GENERATED_PLAN_LENGTH} characters`
    };
  }

  let title;
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return { valid: false, error: "title, when provided, must be a non-empty string" };
    }
    title = body.title.trim().slice(0, 120);
  }

  let previewId;
  if (body.previewId !== undefined) {
    if (typeof body.previewId !== "string" || !body.previewId.trim()) {
      return { valid: false, error: "previewId, when provided, must be a non-empty string" };
    }
    previewId = body.previewId.trim().slice(0, 100);
  }

  return {
    valid: true,
    data: {
      goalId: idCheck.goalId,
      goalVersion: body.goalVersion.trim(),
      generatedPlan: trimmedPlan,
      ...(title !== undefined ? { title } : {}),
      ...(previewId !== undefined ? { previewId } : {})
    }
  };
}
