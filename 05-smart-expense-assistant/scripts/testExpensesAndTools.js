import assert from "node:assert/strict";
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses
} from "../src/services/expenseService.js";
import {
  addExpenseTool,
  getBudgetStatusTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getTotalExpensesTool
} from "../src/tools/expenseTools.js";
import { runWithExpenseAuthContext } from "../src/services/requestContext.js";

console.log("=== Step 3: Isolated Business Function Tests ===");

// Reference totals
const total = calculateTotalExpenses();
assert.equal(total.totalSpent, 13500);
assert.equal(total.currency, "INR");

assert.equal(calculateCategoryExpenses("food").totalSpent, 2200);
assert.equal(calculateCategoryExpenses("  TRAVEL ").totalSpent, 1800);
assert.equal(calculateCategoryExpenses("shopping").totalSpent, 5500);
assert.equal(calculateCategoryExpenses("entertainment").totalSpent, 2200);
assert.equal(calculateCategoryExpenses("utilities").totalSpent, 1800);

// Unknown category
const rent = calculateCategoryExpenses("rent");
assert.equal(rent.found, false);
assert.equal(rent.totalSpent, 0);

// Breakdown & highest category
const breakdown = calculateExpenseBreakdown();
assert.equal(breakdown.totalSpent, 13500);
assert.equal(breakdown.highestCategory.category, "shopping");
assert.equal(breakdown.highestCategory.amount, 5500);

// Budget status & proposed INR 8,000 purchase
const budgetStatus = calculateBudgetStatus(undefined, undefined, 8000);
assert.equal(budgetStatus.monthlyBudget, 20000);
assert.equal(budgetStatus.totalSpent, 13500);
assert.equal(budgetStatus.remainingBudget, 6500);
assert.equal(budgetStatus.isOverBudget, false);
assert.equal(budgetStatus.proposedPurchase.wouldExceedBudget, true);
assert.equal(budgetStatus.proposedPurchase.projectedExceedBy, 1500);

// Empty data & already over-budget cases
const emptyTotal = calculateTotalExpenses([]);
assert.equal(emptyTotal.totalSpent, 0);
const overBudget = calculateBudgetStatus([{ id: 1, category: "rent", amount: 25000 }], 20000);
assert.equal(overBudget.isOverBudget, true);
assert.equal(overBudget.overBudgetBy, 5000);
console.log("PASS isolated business calculations");

console.log("\n=== Step 4: Tool Invocation & Zod Validation Tests ===");

const toolTotal = JSON.parse(await getTotalExpensesTool.invoke({}));
assert.equal(toolTotal.totalSpent, 13500);

const toolFood = JSON.parse(await getCategoryExpensesTool.invoke({ category: "Food" }));
assert.equal(toolFood.found, true);
assert.equal(toolFood.totalSpent, 2200);

const toolRent = JSON.parse(await getCategoryExpensesTool.invoke({ category: "rent" }));
assert.equal(toolRent.found, false);

const toolBreakdown = JSON.parse(await getExpenseBreakdownTool.invoke({}));
assert.equal(toolBreakdown.highestCategory.category, "shopping");

const toolBudget = JSON.parse(await getBudgetStatusTool.invoke({ proposedAmount: 8000 }));
assert.equal(toolBudget.remainingBudget, 6500);
assert.equal(toolBudget.proposedPurchase.projectedExceedBy, 1500);

let badCategoryRejected = false;
try {
  await getCategoryExpensesTool.invoke({ category: 42 });
} catch {
  badCategoryRejected = true;
}
assert.equal(badCategoryRejected, true, "Expected non-string category to fail Zod validation");

let negativeAmountRejected = false;
try {
  await addExpenseTool.invoke({ category: "food", amount: -100 });
} catch {
  negativeAmountRejected = true;
}
assert.equal(negativeAmountRejected, true, "Expected negative amount to fail Zod validation");

// Authorization check in application logic (without mutating starter array in this test)
const unauthorizedWrite = JSON.parse(
  await runWithExpenseAuthContext(false, () =>
    addExpenseTool.invoke({ category: "food", amount: 250 })
  )
);
assert.equal(unauthorizedWrite.added, false);
assert.equal(unauthorizedWrite.authorized, false);

// Authorized write on an isolated copy to verify business logic without mutating starter data
const scratchExpenses = [{ id: 1, category: "food", amount: 100 }];
const authorizedWrite = addExpenseRecord(
  { category: "travel", amount: 300, authorized: true },
  scratchExpenses,
  1000
);
assert.equal(authorizedWrite.added, true);
assert.equal(authorizedWrite.updatedTotalSpent, 400);
assert.equal(authorizedWrite.updatedRemainingBudget, 600);

console.log("PASS all tool invocation, Zod validation, and authorization checks!");
