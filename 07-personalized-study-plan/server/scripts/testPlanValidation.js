import assert from "node:assert/strict";
import {
  calculateStudyBudget,
  MAX_GENERATED_PLAN_LENGTH,
  validateConfirmPlanPayload,
  validateGoalId
} from "../services/planValidation.service.js";

const now = new Date("2026-12-14T10:30:00.000Z");

// 1. Goal 4 days after today, 1.5 hours/day -> 5 inclusive days, 7.5 hours
const fourDaysLater = new Date("2026-12-18T00:00:00.000Z");
const fiveDayBudget = calculateStudyBudget(fourDaysLater, 1.5, now);
assert.equal(fiveDayBudget.days, 5);
assert.equal(fiveDayBudget.availableHours, 7.5);

// 2. Deadline today -> 1 inclusive day
const todayDeadline = new Date("2026-12-14T23:59:59.000Z");
const oneDayBudget = calculateStudyBudget(todayDeadline, 2, now);
assert.equal(oneDayBudget.days, 1);
assert.equal(oneDayBudget.availableHours, 2);

// 3. Past deadline -> 400 error
const yesterday = new Date("2026-12-13T12:00:00.000Z");
assert.throws(
  () => calculateStudyBudget(yesterday, 1.5, now),
  (err) => err.statusCode === 400 && /already passed/i.test(err.message)
);

// 4. Over 30 days (31 inclusive days) -> 400 error
const thirtyOneDays = new Date("2027-01-13T00:00:00.000Z");
assert.throws(
  () => calculateStudyBudget(thirtyOneDays, 1.5, now),
  (err) => err.statusCode === 400 && /up to 30 days/i.test(err.message)
);

// 5. Exactly 30 inclusive days -> allowed
const thirtyDays = new Date("2027-01-12T00:00:00.000Z");
const maxBudget = calculateStudyBudget(thirtyDays, 1, now);
assert.equal(maxBudget.days, 30);

// 6. Goal ID & confirm payload validation
assert.equal(validateGoalId("not-an-id").valid, false);
assert.equal(validateGoalId("507f1f77bcf86cd799439011").valid, true);

const blankPlan = validateConfirmPlanPayload({
  goalId: "507f1f77bcf86cd799439011",
  goalVersion: "2026-12-14T10:30:00.000Z",
  generatedPlan: "   "
});
assert.equal(blankPlan.valid, false);

const oversizedPlan = validateConfirmPlanPayload({
  goalId: "507f1f77bcf86cd799439011",
  goalVersion: "2026-12-14T10:30:00.000Z",
  generatedPlan: "x".repeat(MAX_GENERATED_PLAN_LENGTH + 1)
});
assert.equal(oversizedPlan.valid, false);

const validConfirm = validateConfirmPlanPayload({
  goalId: "507f1f77bcf86cd799439011",
  goalVersion: "2026-12-14T10:30:00.000Z",
  generatedPlan: "Day 1: Hooks basics",
  previewId: "preview-123"
});
assert.equal(validConfirm.valid, true);
assert.equal(validConfirm.data.previewId, "preview-123");

console.log("All StudyPilot plan validation tests passed!");
