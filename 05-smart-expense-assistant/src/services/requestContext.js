import { AsyncLocalStorage } from "node:async_hooks";

const expenseRequestContext = new AsyncLocalStorage();

export function runWithExpenseAuthContext(authorizeExpenseWrite, fn) {
  return expenseRequestContext.run({ authorizeExpenseWrite: authorizeExpenseWrite === true }, fn);
}

export function isExpenseWriteAuthorized() {
  return expenseRequestContext.getStore()?.authorizeExpenseWrite === true;
}
