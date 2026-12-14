import assert from "node:assert/strict";
import {
  validateGeneratePracticePayload,
  validateObjectId,
  validateProfilePayload,
  validateReviewAnswerPayload
} from "../services/validation.service.js";

const validId = "507f1f77bcf86cd799439011";

// Profile validation
const goodProfile = validateProfilePayload({
  role: "Frontend Developer",
  experienceLevel: "Intermediate",
  topics: ["JavaScript", "React", "browser APIs"]
});
assert.equal(goodProfile.valid, true);

assert.equal(
  validateProfilePayload({ role: "", experienceLevel: "Intermediate", topics: ["React"] }).valid,
  false
);
assert.equal(
  validateProfilePayload({ role: "Backend", experienceLevel: "Expert", topics: ["Node"] }).valid,
  false
);
assert.equal(
  validateProfilePayload({ role: "Backend", experienceLevel: "Beginner", topics: [] }).valid,
  false
);

// ObjectId validation
assert.equal(validateObjectId("bad-id").valid, false);
assert.equal(validateObjectId(validId).valid, true);

// Practice generation validation
assert.equal(
  validateGeneratePracticePayload({ profileId: validId, questionCount: 5, rubricType: "coding" }).valid,
  true
);
assert.equal(
  validateGeneratePracticePayload({ profileId: validId, questionCount: 0 }).valid,
  false
);
assert.equal(
  validateGeneratePracticePayload({ profileId: validId, questionCount: 11 }).valid,
  false
);
assert.equal(
  validateGeneratePracticePayload({ profileId: validId, questionCount: 5, rubricType: "trivia" }).valid,
  false
);

// Review validation
assert.equal(
  validateReviewAnswerPayload({
    profileId: validId,
    question: "Explain closures",
    answer: "A closure captures variables from its lexical scope."
  }).valid,
  true
);
assert.equal(
  validateReviewAnswerPayload({
    profileId: validId,
    question: "Explain closures",
    answer: "   "
  }).valid,
  false
);

console.log("All InterviewPrep validation tests passed!");
