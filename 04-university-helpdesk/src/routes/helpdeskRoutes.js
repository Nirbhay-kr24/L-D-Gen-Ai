import { Router } from "express";
import { validateHelpdeskRequest } from "../middleware/validateHelpdeskRequest.js";
import { askHelpdesk } from "../services/helpdeskAgent.js";

const router = Router();

router.post("/chat", validateHelpdeskRequest, async (req, res) => {
  try {
    const response = await askHelpdesk(req.validatedBody.prompt);
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Helpdesk request failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to process your helpdesk request at this time."
    });
  }
});

export default router;
