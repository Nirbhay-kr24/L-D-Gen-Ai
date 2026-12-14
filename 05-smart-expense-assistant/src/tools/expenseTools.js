import { tool } from "langchain";
import { z } from "zod";
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses
} from "../services/expenseService.js";
import { isExpenseWriteAuthorized } from "../services/requestContext.js";

export const getTotalExpensesTool = tool(
  async () => {
    console.log("[Tool Execution] get_total_expenses called with args={}");
    return JSON.stringify(calculateTotalExpenses());
  },
  {
    name: "get_total_expenses",
    description:
      "Calculate the total expenditure in INR across all recorded expenses for the current month.",
    schema: z.object({})
  }
);

export const getCategoryExpensesTool = tool(
  async ({ category }) => {
    console.log(`[Tool Execution] get_category_expenses called with category=${JSON.stringify(category)}`);
    return JSON.stringify(calculateCategoryExpenses(category));
  },
  {
    name: "get_category_expenses",
    description:
      "Calculate total expenditure in INR for a specific expense category (such as food, travel, shopping, entertainment, or utilities). Returns a not-found result if no expenses exist for that category.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1, "Category must be a non-empty string.")
        .describe("The expense category to look up, e.g. 'food', 'travel', 'shopping', 'entertainment', or 'utilities'.")
    })
  }
);

export const getExpenseBreakdownTool = tool(
  async () => {
    console.log("[Tool Execution] get_expense_breakdown called with args={}");
    return JSON.stringify(calculateExpenseBreakdown());
  },
  {
    name: "get_expense_breakdown",
    description:
      "Group all recorded expenses by category (sorted highest to lowest) and identify the highest-spending category.",
    schema: z.object({})
  }
);

export const getBudgetStatusTool = tool(
  async ({ proposedAmount }) => {
    console.log(
      `[Tool Execution] get_budget_status called with args=${JSON.stringify(
        proposedAmount !== undefined ? { proposedAmount } : {}
      )}`
    );
    return JSON.stringify(calculateBudgetStatus(undefined, undefined, proposedAmount));
  },
  {
    name: "get_budget_status",
    description:
      "Retrieve the monthly budget, total spent, and remaining balance in INR. Optionally pass proposedAmount to deterministically check whether an additional purchase would exceed the budget and by how much.",
    schema: z.object({
      proposedAmount: z
        .number()
        .finite()
        .positive("proposedAmount must be a positive number.")
        .optional()
        .describe(
          "Optional additional purchase amount in INR to evaluate against the remaining budget."
        )
    })
  }
);

export const addExpenseTool = tool(
  async ({ category, amount }) => {
    console.log(
      `[Tool Execution] add_expense called with category=${JSON.stringify(category)}, amount=${amount}`
    );
    const authorized = isExpenseWriteAuthorized();
    return JSON.stringify(addExpenseRecord({ category, amount, authorized }));
  },
  {
    name: "add_expense",
    description:
      "Bonus tool: Add a new expense record in INR to the in-memory list for this session. Requires positive finite amount and explicit user authorization in the request.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1, "Category must be a non-empty string.")
        .describe("Expense category, e.g. 'food', 'travel', 'shopping', 'entertainment', or 'utilities'."),
      amount: z
        .number()
        .finite()
        .positive("Amount must be a positive number.")
        .describe("Positive expense amount in INR.")
    })
  }
);

export const expenseTools = [
  getTotalExpensesTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getBudgetStatusTool,
  addExpenseTool
];
