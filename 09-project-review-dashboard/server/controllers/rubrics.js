import Rubric from "../models/Rubric.js";
import { validateRubricPayload } from "../services/validation.service.js";

export async function listRubrics(req, res) {
  try {
    const rubrics = await Rubric.find().sort({ createdAt: -1 });
    return res.status(200).json(rubrics);
  } catch (error) {
    console.error("List Rubrics Error:", error.message);
    return res.status(500).json({ error: "Database error while listing rubrics." });
  }
}

export async function createRubric(req, res) {
  const validation = validateRubricPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const rubric = await Rubric.create(validation.data);
    return res.status(201).json(rubric);
  } catch (error) {
    console.error("Create Rubric Error:", error.message);
    return res.status(500).json({ error: "Database error while creating rubric." });
  }
}
