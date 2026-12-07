import { Router } from "express";
import { validateCareerRequest } from "../middleware/validateCareerRequest.js";
import { analyzeCareerProfile } from "../services/careerResearchAgent.js";

const router = Router();

router.post("/analyze", validateCareerRequest, async (req, res) => {
  try {
    const response = await analyzeCareerProfile(req.validatedBody);
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Career analysis failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to complete career research at this time."
    });
  }
});

export default router;
