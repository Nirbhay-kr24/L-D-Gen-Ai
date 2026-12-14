import { CURRENCY, products as defaultProducts } from "../data/products.js";

function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Safely parses a RAM string like "16GB" or "8 GB" into a numeric GB value.
 * Returns null when the product has no RAM field (e.g. accessories) or is unparseable.
 */
export function parseRamGB(ramValue) {
  if (typeof ramValue !== "string") {
    return null;
  }
  const match = ramValue.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  if (!match) {
    return null;
  }
  return Number(match[1]);
}

function formatProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    stock: product.stock,
    inStock: product.stock > 0,
    ...(product.ram ? { ram: product.ram } : {})
  };
}

/**
 * Looks up a product by normalized exact name or partial name match.
 */
export function findProductByName(productName, catalog = defaultProducts) {
  const normalizedQuery = normalizeText(productName);
  if (!normalizedQuery) {
    return {
      found: false,
      query: "",
      currency: CURRENCY,
      message: "No product name was provided."
    };
  }

  const exactMatch = catalog.find(
    (item) => normalizeText(item.name) === normalizedQuery
  );
  if (exactMatch) {
    return {
      found: true,
      currency: CURRENCY,
      product: formatProduct(exactMatch)
    };
  }

  const partialMatches = catalog.filter((item) =>
    normalizeText(item.name).includes(normalizedQuery)
  );

  if (partialMatches.length === 1) {
    return {
      found: true,
      currency: CURRENCY,
      product: formatProduct(partialMatches[0])
    };
  }

  if (partialMatches.length > 1) {
    return {
      found: true,
      multipleMatches: true,
      currency: CURRENCY,
      products: partialMatches.map(formatProduct)
    };
  }

  return {
    found: false,
    query: normalizedQuery,
    currency: CURRENCY,
    message: `No product matching "${normalizedQuery}" was found in the store catalogue.`
  };
}

/**
 * Filters products by category, inclusive maxPrice, and optional minRamGB.
 * Returns matching products including stock metadata (out-of-stock items are included with inStock: false).
 */
export function filterProducts(
  { category, maxPrice, minRamGB },
  catalog = defaultProducts
) {
  const normalizedCategory = normalizeText(category);
  if (!normalizedCategory) {
    return {
      currency: CURRENCY,
      filters: { category: "", maxPrice, minRamGB },
      count: 0,
      products: []
    };
  }

  const matching = catalog
    .filter((item) => normalizeText(item.category) === normalizedCategory)
    .filter((item) => (maxPrice !== undefined ? item.price <= maxPrice : true))
    .filter((item) => {
      if (minRamGB === undefined) {
        return true;
      }
      const ramGB = parseRamGB(item.ram);
      return ramGB !== null && ramGB >= minRamGB;
    })
    .map(formatProduct);

  return {
    currency: CURRENCY,
    filters: {
      category: normalizedCategory,
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      ...(minRamGB !== undefined ? { minRamGB } : {})
    },
    count: matching.length,
    products: matching
  };
}

/**
 * Checks stock availability for a product by name.
 */
export function checkProductStock(productName, catalog = defaultProducts) {
  const lookup = findProductByName(productName, catalog);
  if (!lookup.found) {
    return {
      found: false,
      query: lookup.query,
      inStock: false,
      message: lookup.message
    };
  }

  if (lookup.multipleMatches) {
    return {
      found: true,
      multipleMatches: true,
      products: lookup.products.map((p) => ({
        name: p.name,
        stock: p.stock,
        inStock: p.inStock,
        status: p.inStock ? "In stock" : "Out of stock"
      }))
    };
  }

  const { product } = lookup;
  return {
    found: true,
    name: product.name,
    stock: product.stock,
    inStock: product.inStock,
    status: product.inStock ? "In stock" : "Out of stock"
  };
}

/**
 * Bonus: Calculates the combined price of selected products and quantities,
 * checks stock availability for each item, and optionally checks against a budget.
 */
export function calculateBundleCost(
  { items, budget },
  catalog = defaultProducts
) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("items must be a non-empty array.");
  }

  const lineItems = [];
  const unavailableItems = [];
  let totalCost = 0;

  for (const entry of items) {
    const quantity = entry.quantity ?? 1;
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Invalid quantity for "${entry.productName}": must be a positive integer.`);
    }

    const lookup = findProductByName(entry.productName, catalog);
    if (!lookup.found || lookup.multipleMatches) {
      unavailableItems.push({
        productName: entry.productName,
        reason: lookup.multipleMatches
          ? "Ambiguous product name; please specify exact product."
          : "Product not found in store catalogue."
      });
      continue;
    }

    const { product } = lookup;
    const subtotal = product.price * quantity;
    const hasEnoughStock = product.stock >= quantity;

    if (!hasEnoughStock) {
      unavailableItems.push({
        productName: product.name,
        requestedQuantity: quantity,
        availableStock: product.stock,
        reason:
          product.stock === 0
            ? "Out of stock."
            : `Insufficient stock (requested ${quantity}, available ${product.stock}).`
      });
    }

    totalCost += subtotal;
    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal,
      availableStock: product.stock,
      hasEnoughStock
    });
  }

  const result = {
    currency: CURRENCY,
    lineItems,
    totalCost,
    allItemsAvailable: unavailableItems.length === 0,
    unavailableItems
  };

  if (budget !== undefined) {
    if (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0) {
      throw new Error("budget must be a non-negative finite number.");
    }
    result.budget = budget;
    result.withinBudget = totalCost <= budget;
    result.remainingBudget = budget - totalCost;
    result.exceedsBy = totalCost > budget ? totalCost - budget : 0;
  }

  return result;
}
