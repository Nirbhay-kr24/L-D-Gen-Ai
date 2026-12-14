import assert from "node:assert/strict";
import {
  calculateBundleCost,
  checkProductStock,
  filterProducts,
  findProductByName,
  parseRamGB
} from "../src/services/catalogService.js";
import {
  calculateBundleCostTool,
  checkStockTool,
  filterProductsTool,
  searchProductTool
} from "../src/tools/shoppingTools.js";

console.log("=== Step 3: Isolated Catalog & Business Logic Tests ===");

// RAM parsing
assert.equal(parseRamGB("16GB"), 16);
assert.equal(parseRamGB("8 GB"), 8);
assert.equal(parseRamGB(undefined), null);

// Existing & unknown product lookup
const macbook = findProductByName("  macbook air ");
assert.equal(macbook.found, true);
assert.equal(macbook.product.price, 90000);
assert.equal(macbook.product.inStock, true);

const unknown = findProductByName("Gaming Monitor");
assert.equal(unknown.found, false);

// Zero stock check
const dellStock = checkProductStock("Dell Inspiron");
assert.equal(dellStock.found, true);
assert.equal(dellStock.stock, 0);
assert.equal(dellStock.inStock, false);

// Inclusive maxPrice = 60000 (should return Lenovo 45k, ASUS 55k, Dell 60k)
const under60k = filterProducts({ category: "laptop", maxPrice: 60000 });
assert.equal(under60k.count, 3);
assert.deepEqual(
  under60k.products.map((p) => p.name),
  ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]
);

// Budget 60000 + minRamGB 16 -> ASUS (inStock: true) and Dell (inStock: false)
const ram16Under60k = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
assert.equal(ram16Under60k.count, 2);
assert.equal(ram16Under60k.products.find((p) => p.name === "ASUS Vivobook").inStock, true);
assert.equal(ram16Under60k.products.find((p) => p.name === "Dell Inspiron").inStock, false);

// Unavailable RAM requirement
const ram32 = filterProducts({ category: "laptop", minRamGB: 32 });
assert.equal(ram32.count, 0);

// Accessories without RAM field
const accessories = filterProducts({ category: "accessories", maxPrice: 4000 });
assert.equal(accessories.count, 2);

// Bonus bundle calculation
const bundle = calculateBundleCost({
  items: [
    { productName: "ASUS Vivobook", quantity: 1 },
    { productName: "Logitech Mouse", quantity: 1 },
    { productName: "Mechanical Keyboard", quantity: 1 }
  ],
  budget: 60000
});
assert.equal(bundle.totalCost, 60000);
assert.equal(bundle.withinBudget, true);
assert.equal(bundle.remainingBudget, 0);
assert.equal(bundle.allItemsAvailable, true);

console.log("PASS isolated catalog & bundle business logic");

console.log("\n=== Step 4: Custom Tool & Zod Validation Tests ===");

const tSearch = JSON.parse(await searchProductTool.invoke({ productName: "MacBook Air" }));
assert.equal(tSearch.product.price, 90000);

const tFilter = JSON.parse(
  await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })
);
assert.equal(tFilter.count, 2);

const tStock = JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" }));
assert.equal(tStock.inStock, false);

const tBundle = JSON.parse(
  await calculateBundleCostTool.invoke({
    items: [
      { productName: "Lenovo IdeaPad", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 }
    ],
    budget: 50000
  })
);
assert.equal(tBundle.totalCost, 48500);
assert.equal(tBundle.withinBudget, true);

let negativeBudgetRejected = false;
try {
  await filterProductsTool.invoke({ category: "laptop", maxPrice: -500 });
} catch {
  negativeBudgetRejected = true;
}
assert.equal(negativeBudgetRejected, true, "Expected negative maxPrice to fail Zod validation");

let invalidProductTypeRejected = false;
try {
  await searchProductTool.invoke({ productName: 123 });
} catch {
  invalidProductTypeRejected = true;
}
assert.equal(invalidProductTypeRejected, true, "Expected non-string productName to fail Zod validation");

console.log("PASS all custom tool & Zod validation checks!");
