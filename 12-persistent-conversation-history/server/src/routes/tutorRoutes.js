import { Router } from "express";
import { validateChatPayload } from "../middleware/validateTutorRequest.js";
import {
  UpstreamModelError,
  handlePersistentTutorTurn
} from "../services/tutorService.js";

const router = Router();

router.post("/chat", validateChatPayload, async (req, res) => {
  try {
    const result = await handlePersistentTutorTurn(req.validatedBody);
    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof UpstreamModelError) {
      console.error("Tutor model failure:", error.message);
      return res.status(502).json({ error: "AI service failed to respond." });
    }
    console.error("Tutor database failure:", error?.message || "Unknown error");
    return res.status(500).json({ error: "Database error while processing conversation." });
  }
});

export default router;
