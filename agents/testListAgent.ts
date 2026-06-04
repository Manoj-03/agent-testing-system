const fs = require("fs");

const testCasesPath = "data/testCases.json";

if (!fs.existsSync(testCasesPath)) {
  console.log("No testCases.json found. Run planner first.");
  process.exit(1);
}

const testCases = JSON.parse(
  fs.readFileSync(testCasesPath, "utf-8")
);

console.log("\n===== GENERATED TEST CASE LIST =====\n");

for (const tc of testCases) {
  const tags = tc.tags
    ? tc.tags.map((tag: string) => `@${tag}`).join(" ")
    : "";

  console.log(
    `${tc.id} | ${tc.type} | ${tc.title} | ${tags}`
  );
}

console.log(`\nTotal Test Cases: ${testCases.length}`);

export {};
