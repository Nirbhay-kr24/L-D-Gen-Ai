import { Router } from "express";
import { validateEvaluateRequest } from "../middleware/validateEvaluateRequest.js";
import { evaluateInterviewAnswer } from "../services/interviewEvaluator.js";

const router = Router();

router.post("/evaluate", validateEvaluateRequest, async (req, res) => {
  try {
    const response = await evaluateInterviewAnswer(req.validatedBody);
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Interview evaluation failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to evaluate the interview answer at this time."
    });
  }
});

export default router;
