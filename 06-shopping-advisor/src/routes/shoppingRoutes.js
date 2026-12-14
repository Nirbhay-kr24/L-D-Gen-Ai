import { Router } from "express";
import { validateShoppingRequest } from "../middleware/validateShoppingRequest.js";
import { askShoppingAdvisor } from "../services/shoppingAgent.js";

const router = Router();

router.post("/chat", validateShoppingRequest, async (req, res) => {
  try {
    const response = await askShoppingAdvisor(req.validatedBody.prompt);
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Shopping advisor request failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to process your shopping request at this time."
    });
  }
});

export default router;
