import { tool } from "langchain";
import { z } from "zod";
import {
  calculateBundleCost,
  checkProductStock,
  filterProducts,
  findProductByName
} from "../services/catalogService.js";

export const searchProductTool = tool(
  async ({ productName }) => {
    console.log(`[Tool Execution] search_product called with productName=${JSON.stringify(productName)}`);
    return JSON.stringify(findProductByName(productName));
  },
  {
    name: "search_product",
    description:
      "Look up a specific product by name in the internal store catalogue to get its price in INR, category, RAM (if applicable), and stock count.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1, "productName must be a non-empty string.")
        .describe("The product name to search for, e.g. 'MacBook Air' or 'ASUS Vivobook'.")
    })
  }
);

export const filterProductsTool = tool(
  async ({ category, maxPrice, minRamGB }) => {
    console.log(
      `[Tool Execution] filter_products called with args=${JSON.stringify({
        category,
        ...(maxPrice !== undefined ? { maxPrice } : {}),
        ...(minRamGB !== undefined ? { minRamGB } : {})
      })}`
    );
    return JSON.stringify(filterProducts({ category, maxPrice, minRamGB }));
  },
  {
    name: "filter_products",
    description:
      "Filter internal store products by category (e.g. 'laptop' or 'accessories'), optional inclusive maximum price in INR, and optional minimum RAM in GB. Returns all matching products including stock availability.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1, "category must be a non-empty string.")
        .describe("Product category such as 'laptop' or 'accessories'."),
      maxPrice: z
        .number()
        .finite()
        .nonnegative("maxPrice must be a non-negative number.")
        .optional()
        .describe("Optional inclusive maximum price in INR."),
      minRamGB: z
        .number()
        .finite()
        .positive("minRamGB must be a positive number.")
        .optional()
        .describe("Optional minimum RAM capacity in GB (e.g. 8 or 16).")
    })
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    console.log(`[Tool Execution] check_stock called with productName=${JSON.stringify(productName)}`);
    return JSON.stringify(checkProductStock(productName));
  },
  {
    name: "check_stock",
    description:
      "Check whether a specific product is currently in stock or out of stock in the store.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1, "productName must be a non-empty string.")
        .describe("The product name to check stock for, e.g. 'Dell Inspiron'.")
    })
  }
);

export const calculateBundleCostTool = tool(
  async ({ items, budget }) => {
    console.log(
      `[Tool Execution] calculate_bundle_cost called with args=${JSON.stringify({
        items,
        ...(budget !== undefined ? { budget } : {})
      })}`
    );
    return JSON.stringify(calculateBundleCost({ items, budget }));
  },
  {
    name: "calculate_bundle_cost",
    description:
      "Bonus tool: Calculate the combined price in INR of multiple selected store products with quantities, verify stock for each item, and optionally check whether the bundle fits within a budget.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z
              .string()
              .trim()
              .min(1, "productName must be a non-empty string.")
              .describe("Exact or clear product name from the store catalogue."),
            quantity: z
              .number()
              .int()
              .positive("quantity must be a positive integer.")
              .default(1)
              .describe("Number of units to include (default 1).")
          })
        )
        .min(1, "At least one item is required."),
      budget: z
        .number()
        .finite()
        .nonnegative("budget must be a non-negative number.")
        .optional()
        .describe("Optional total budget in INR to check against.")
    })
  }
);

export const internalShoppingTools = [
  searchProductTool,
  filterProductsTool,
  checkStockTool,
  calculateBundleCostTool
];
