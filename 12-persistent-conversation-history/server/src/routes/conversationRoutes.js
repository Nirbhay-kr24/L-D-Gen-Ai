import { Router } from "express";
import { validateConversationIdParam } from "../middleware/validateTutorRequest.js";
import {
  getConversationWithMessages,
  listAllConversations
} from "../services/memoryService.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const conversations = await listAllConversations();
    return res.status(200).json(conversations);
  } catch (error) {
    console.error("List Conversations Error:", error?.message || "Unknown error");
    return res.status(500).json({ error: "Database error while listing conversations." });
  }
});

router.get("/:id/messages", validateConversationIdParam, async (req, res) => {
  try {
    const result = await getConversationWithMessages(req.conversationId);
    if (!result) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    return res.status(200).json(result);
  } catch (error) {
    console.error("Load Messages Error:", error?.message || "Unknown error");
    return res.status(500).json({ error: "Database error while loading messages." });
  }
});

export default router;
