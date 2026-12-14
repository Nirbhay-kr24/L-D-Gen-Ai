import { Router } from "express";
import {
  validateChatPayload,
  validateConversationIdParam
} from "../middleware/validateTutorRequest.js";
import { memoryStore } from "../services/memoryService.js";
import { handleTutorTurn } from "../services/tutorService.js";

const router = Router();

router.post("/chat", validateChatPayload, async (req, res) => {
  try {
    const result = await handleTutorTurn(req.validatedBody);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Tutor chat failed:", error?.message || "Unknown error");
    return res.status(502).json({ error: "Unable to complete chat request at this time." });
  }
});

router.delete("/conversations/:id", validateConversationIdParam, (req, res) => {
  memoryStore.clearConversation(req.conversationId);
  return res.status(204).end();
});

export default router;
