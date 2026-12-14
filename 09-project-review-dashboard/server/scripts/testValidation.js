import assert from "node:assert/strict";
import {
  MAX_FEEDBACK_LENGTH,
  validateApproveReviewPayload,
  validateObjectId,
  validateRubricPayload,
  validateSubmissionPayload
} from "../services/validation.service.js";

const validId = "507f1f77bcf86cd799439011";

// Rubric validation
const goodRubric = validateRubricPayload({
  title: "REST API Project Rubric",
  assignmentInstructions: "Evaluate endpoint design, input validation, error handling, and code structure.",
  criteria: [
    { name: "Functionality", description: "Endpoints work as specified." },
    { name: "Validation", description: "Inputs are checked before persistence." },
    { name: "Error handling", description: "Proper HTTP status codes are returned." },
    { name: "Code organization", description: "Routes, controllers, and models are separated." }
  ]
});
assert.equal(goodRubric.valid, true);

assert.equal(
  validateRubricPayload({ title: "Bad", assignmentInstructions: "Check", criteria: [] }).valid,
  false
);

// Submission validation (with and without codeExcerpt)
assert.equal(
  validateSubmissionPayload({
    rubricId: validId,
    projectName: "Task Tracker API",
    summary: "Implemented Express routes for creating and listing tasks."
  }).valid,
  true
);

assert.equal(
  validateSubmissionPayload({
    rubricId: "bad-id",
    projectName: "Task Tracker",
    summary: "Summary"
  }).valid,
  false
);

// Approval validation
assert.equal(validateObjectId("bad-id").valid, false);
assert.equal(validateApproveReviewPayload({ finalFeedback: "   " }).valid, false);
assert.equal(
  validateApproveReviewPayload({ finalFeedback: "x".repeat(MAX_FEEDBACK_LENGTH + 1) }).valid,
  false
);
assert.equal(
  validateApproveReviewPayload({ finalFeedback: "Instructor-approved feedback" }).valid,
  true
);

console.log("All Project Review Dashboard validation tests passed!");
