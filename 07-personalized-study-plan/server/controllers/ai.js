import crypto from "node:crypto";
import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { getHistory, addMessage } from "../services/memory.service.js";
import {
  calculateStudyBudget,
  validateConfirmPlanPayload,
  validateGoalId
} from "../services/planValidation.service.js";

/**
 * Generates an AI study plan preview for a saved goal without persisting to MongoDB.
 */
export async function previewPlan(req, res) {
  const idCheck = validateGoalId(req.body?.goalId);
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  let goal;
  try {
    goal = await StudyGoal.findById(idCheck.goalId);
  } catch (error) {
    console.error("Preview Goal Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading study goal" });
  }

  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  let budget;
  try {
    budget = calculateStudyBudget(goal.deadline, goal.hoursPerDay);
  } catch (error) {
    return res.status(error.statusCode || 400).json({ error: error.message });
  }

  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, budget.days);
  } catch (error) {
    console.error("Plan Preview Model Error:", error.message);
    return res.status(502).json({ error: "AI service failed to generate study plan preview" });
  }

  return res.status(200).json({
    goalId: String(goal._id),
    previewId: crypto.randomUUID(),
    days: budget.days,
    availableHours: budget.availableHours,
    goalVersion: goal.updatedAt.toISOString(),
    generatedPlan
  });
}

/**
 * Confirms and persists a student-approved (optionally edited) study plan draft
 * after verifying the goal still exists, has a valid deadline, and matches goalVersion.
 */
export async function confirmPlan(req, res) {
  const validation = validateConfirmPlanPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { goalId, goalVersion, generatedPlan, title, previewId } = validation.data;

  let goal;
  try {
    goal = await StudyGoal.findById(goalId);
  } catch (error) {
    console.error("Confirm Goal Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading study goal" });
  }

  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  try {
    calculateStudyBudget(goal.deadline, goal.hoursPerDay);
  } catch (error) {
    return res.status(error.statusCode || 400).json({ error: error.message });
  }

  if (goal.updatedAt.toISOString() !== goalVersion) {
    return res.status(409).json({
      error: "Study goal was updated after preview. Please generate a fresh preview."
    });
  }

  try {
    if (previewId) {
      const existing = await StudyPlan.findOne({ goalId: goal._id, previewId });
      if (existing) {
        return res.status(200).json(existing);
      }
    }

    const studyPlan = await StudyPlan.create({
      goalId: goal._id,
      title: title || `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      source: "ai",
      ...(previewId ? { previewId } : {}),
      tasks: []
    });

    return res.status(201).json(studyPlan);
  } catch (error) {
    console.error("Confirm Plan Save Error:", error.message);
    return res.status(500).json({ error: "Database error while saving study plan" });
  }
}

export async function generatePlan(req, res) {
  const idCheck = validateGoalId(req.body?.goalId);
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  let goal;
  try {
    goal = await StudyGoal.findById(idCheck.goalId);
  } catch (error) {
    console.error("Generate Goal Lookup Error:", error.message);
    return res.status(500).json({ error: "Database error while loading study goal" });
  }

  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  let budget;
  try {
    budget = calculateStudyBudget(goal.deadline, goal.hoursPerDay);
  } catch (error) {
    return res.status(error.statusCode || 400).json({ error: error.message });
  }

  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, budget.days);
  } catch (error) {
    console.error("Plan Generation Model Error:", error.message);
    return res.status(502).json({ error: "AI service failed to generate study plan" });
  }

  try {
    const studyPlan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      source: "ai",
      tasks: []
    });

    return res.status(201).json(studyPlan);
  } catch (error) {
    console.error("Plan Save Error:", error.message);
    return res.status(500).json({ error: "Database error while saving study plan" });
  }
}










export async function chat(req, res) {
  // Extract the user's prompt.
  const { prompt , conversationId } = req.body ?? {};

  const userMessage = prompt

  // STEP 3 — Validate incoming input.
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "A non-empty prompt is required",
    });
  }

  try {
    // STEP 4 — Send the prompt to Gemini through LangChain.
    let history = getHistory(conversationId)

    const messages = [
      { role: 'system', content: STUDY_ASSISTANT_SYSTEM_PROMPT },
      ...history,
      { role: "user", content: prompt }
    ]




    const result = await llm.invoke(messages);





    // STEP 5 — Extract the generated text.
    const answer = result.text ?? "";

    addMessage(conversationId , 'user', userMessage)
    addMessage(conversationId , 'system', answer)

    // STEP 6 — Return the response to the client.
    return res.json({
      response: answer,
    });

  } catch (error) {
    console.error("LangChain call failed:", error.message);

    return res.status(502).json({
      error: "AI service failed",
    });
  }
}

// Identify the Gaps

