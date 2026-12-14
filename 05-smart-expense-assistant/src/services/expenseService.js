import { CURRENCY, expenses as defaultExpenses, monthlyBudget as defaultBudget } from "../data/expenses.js";

function normalizeCategory(category) {
  if (typeof category !== "string") {
    return "";
  }
  return category.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Computes total expenditure across all recorded expenses without mutating the input array.
 */
export function calculateTotalExpenses(expenseList = defaultExpenses) {
  const totalSpent = expenseList.reduce((sum, item) => sum + item.amount, 0);
  return {
    currency: CURRENCY,
    totalSpent,
    transactionCount: expenseList.length
  };
}

/**
 * Computes total expenditure for a specific normalized category.
 * Returns a consistent not-found result when no matching records exist.
 */
export function calculateCategoryExpenses(category, expenseList = defaultExpenses) {
  const normalizedCategory = normalizeCategory(category);
  if (!normalizedCategory) {
    return {
      found: false,
      category: "",
      currency: CURRENCY,
      totalSpent: 0,
      transactionCount: 0,
      message: "No category was provided."
    };
  }

  const matching = expenseList.filter(
    (item) => normalizeCategory(item.category) === normalizedCategory
  );

  if (matching.length === 0) {
    return {
      found: false,
      category: normalizedCategory,
      currency: CURRENCY,
      totalSpent: 0,
      transactionCount: 0,
      message: `No recorded expenses found for category "${normalizedCategory}".`
    };
  }

  const totalSpent = matching.reduce((sum, item) => sum + item.amount, 0);
  return {
    found: true,
    category: normalizedCategory,
    currency: CURRENCY,
    totalSpent,
    transactionCount: matching.length
  };
}

/**
 * Groups expenses by category, accumulating amounts (not record counts),
 * sorted descending by total amount, and identifies the highest-spending category.
 */
export function calculateExpenseBreakdown(expenseList = defaultExpenses) {
  const totalsByCategory = expenseList.reduce((acc, item) => {
    const cat = normalizeCategory(item.category);
    acc[cat] = (acc[cat] || 0) + item.amount;
    return acc;
  }, {});

  const categories = Object.entries(totalsByCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const totalSpent = categories.reduce((sum, entry) => sum + entry.amount, 0);
  const highestCategory = categories.length > 0 ? categories[0] : null;

  return {
    currency: CURRENCY,
    totalSpent,
    highestCategory,
    categories
  };
}

/**
 * Computes monthly budget status and remaining balance.
 * Optionally evaluates a proposed additional expense using deterministic JavaScript arithmetic.
 */
export function calculateBudgetStatus(
  expenseList = defaultExpenses,
  budget = defaultBudget,
  proposedAmount = undefined
) {
  const { totalSpent } = calculateTotalExpenses(expenseList);
  const remainingBudget = budget - totalSpent;
  const isOverBudget = totalSpent > budget;
  const overBudgetBy = isOverBudget ? totalSpent - budget : 0;

  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalSpent,
    remainingBudget,
    isOverBudget,
    overBudgetBy
  };

  if (proposedAmount !== undefined) {
    if (typeof proposedAmount !== "number" || !Number.isFinite(proposedAmount) || proposedAmount <= 0) {
      throw new Error("proposedAmount must be a positive finite number.");
    }

    const projectedTotalSpent = totalSpent + proposedAmount;
    const projectedRemainingBudget = budget - projectedTotalSpent;
    const wouldExceedBudget = projectedTotalSpent > budget;
    const projectedExceedBy = wouldExceedBudget ? projectedTotalSpent - budget : 0;

    status.proposedPurchase = {
      proposedAmount,
      projectedTotalSpent,
      projectedRemainingBudget,
      wouldExceedBudget,
      projectedExceedBy
    };
  }

  return status;
}

/**
 * Bonus: Adds a new expense to the in-memory list after validating positive finite amount
 * and verifying explicit application-level authorization.
 */
export function addExpenseRecord(
  { category, amount, authorized },
  expenseList = defaultExpenses,
  budget = defaultBudget
) {
  if (authorized !== true) {
    return {
      added: false,
      authorized: false,
      message:
        "Expense modification denied: explicit user authorization is required (set authorizeExpenseWrite: true in the request)."
    };
  }

  const normalizedCategory = normalizeCategory(category);
  if (!normalizedCategory) {
    return {
      added: false,
      authorized: true,
      message: "Invalid category: must be a non-empty string."
    };
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return {
      added: false,
      authorized: true,
      message: "Invalid amount: must be a positive finite number."
    };
  }

  const nextId =
    expenseList.length > 0 ? Math.max(...expenseList.map((item) => item.id)) + 1 : 1;
  const newExpense = {
    id: nextId,
    category: normalizedCategory,
    amount
  };

  expenseList.push(newExpense);
  const updatedBudgetStatus = calculateBudgetStatus(expenseList, budget);

  return {
    added: true,
    authorized: true,
    expense: newExpense,
    updatedTotalSpent: updatedBudgetStatus.totalSpent,
    updatedRemainingBudget: updatedBudgetStatus.remainingBudget,
    currency: CURRENCY,
    note: "Added to in-memory expenses for this session; changes reset when the server restarts."
  };
}
