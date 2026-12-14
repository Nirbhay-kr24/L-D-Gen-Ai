import assert from "node:assert/strict";
import { lookupUniversityInformation } from "../src/data/universityInformation.js";
import { getUniversityInformationTool } from "../src/tools/universityInfoTool.js";

console.log("=== Step 2: Direct lookupUniversityInformation tests ===");

const attendanceResult = lookupUniversityInformation("attendance");
assert.equal(attendanceResult.found, true);
assert.equal(attendanceResult.topic, "attendance");
assert.match(attendanceResult.information, /75%/);
console.log("PASS exact topic:", attendanceResult);

const normalizedResult = lookupUniversityInformation("  LiBrArY  ");
assert.equal(normalizedResult.found, true);
assert.equal(normalizedResult.topic, "library");
assert.match(normalizedResult.information, /8 AM to 10 PM/);
console.log("PASS normalized topic:", normalizedResult);

const unknownLookup = lookupUniversityInformation("hostel wifi");
assert.equal(unknownLookup.found, false);
console.log("PASS unknown topic:", unknownLookup);

console.log("\n=== Step 4: Independent getUniversityInformationTool tests ===");

const validToolResult = JSON.parse(
  await getUniversityInformationTool.invoke({ topic: "  FEES " })
);
assert.equal(validToolResult.found, true);
assert.equal(validToolResult.topic, "fees");
assert.match(validToolResult.information, /December 5/);
console.log("PASS tool valid topic:", validToolResult);

const unknownToolResult = JSON.parse(
  await getUniversityInformationTool.invoke({ topic: "hostel wifi" })
);
assert.equal(unknownToolResult.found, false);
console.log("PASS tool unknown topic:", unknownToolResult);

let validationFailed = false;
try {
  await getUniversityInformationTool.invoke({ topic: 12345 });
} catch (error) {
  validationFailed = true;
  console.log("PASS tool invalid argument type rejected by Zod:", error.message);
}
assert.equal(validationFailed, true, "Expected Zod validation to reject non-string topic");

console.log("\nAll lookup and tool tests passed!");
