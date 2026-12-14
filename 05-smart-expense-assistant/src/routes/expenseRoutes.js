import { Router } from "express";
import { validateExpenseRequest } from "../middleware/validateExpenseRequest.js";
import { askExpenseAssistant } from "../services/expenseAgent.js";
import { runWithExpenseAuthContext } from "../services/requestContext.js";

const router = Router();

router.post("/chat", validateExpenseRequest, async (req, res) => {
  try {
    const { prompt, authorizeExpenseWrite } = req.validatedBody;
    const response = await runWithExpenseAuthContext(authorizeExpenseWrite, () =>
      askExpenseAssistant(prompt)
    );
    return res.status(200).json({ response });
  } catch (error) {
    console.error("Expense assistant request failed:", error?.message || "Unknown error");
    return res.status(502).json({
      error: "Unable to process your expense request at this time."
    });
  }
});

export default router;
