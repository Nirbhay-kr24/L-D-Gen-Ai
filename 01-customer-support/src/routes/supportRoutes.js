import { Router } from "express";
import { validateSupportRequest } from "../middleware/validateSupportRequest.js";
import { generateSupportReply } from "../services/geminiClient.js";

const router = Router();

router.post("/reply", validateSupportRequest, async (req, res) => {
  try {
    const response = await generateSupportReply(req.validatedBody);
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Support reply generation failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to generate a support reply at this time."
    });
  }
});

export default router;
