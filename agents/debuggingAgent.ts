const fs = require("fs");

const resultsPath = "reports/results.json";

if (!fs.existsSync(resultsPath)) {
  console.log("No results.json found. Run tests first.");
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(resultsPath, "utf-8"));

let total = 0;
let passed = 0;
let failed = 0;
let skipped = 0;
let flaky = 0;

const failedTests: any[] = [];
const flakyTests: any[] = [];

function processSuites(suites: any[]) {
  for (const suite of suites || []) {
    if (suite.suites) {
      processSuites(suite.suites);
    }

    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        total++;

        const resultsArray = test.results || [];

        const statuses = resultsArray.map((r: any) => r.status);

        const finalStatus =
          statuses.includes("passed") &&
          statuses.some((s: string) => s !== "passed")
            ? "flaky"
            : resultsArray[resultsArray.length - 1]?.status || "unknown";

        if (finalStatus === "passed") {
          passed++;
        } else if (finalStatus === "skipped") {
          skipped++;
        } else if (finalStatus === "flaky") {
          flaky++;

          flakyTests.push({
            title: spec.title,
            file: suite.file,
            statuses
          });
        } else {
          failed++;

          const lastResult = resultsArray[resultsArray.length - 1];

          failedTests.push({
            title: spec.title,
            file: suite.file,
            status: finalStatus,
            error: lastResult?.error?.message || "No error message"
          });
        }
      }
    }
  }
}

processSuites(results.suites);

console.log("\n===== TEST EXECUTION SUMMARY =====");
console.log(`Total Tests : ${total}`);
console.log(`Passed      : ${passed}`);
console.log(`Failed      : ${failed}`);
console.log(`Skipped     : ${skipped}`);
console.log(`Flaky       : ${flaky}`);

if (flakyTests.length > 0) {
  console.log("\n===== FLAKY TESTS =====");

  for (const flakyTest of flakyTests) {
    console.log(`\nTest  : ${flakyTest.title}`);
    console.log(`File  : ${flakyTest.file}`);
    console.log(`Runs  : ${flakyTest.statuses.join(" -> ")}`);
  }
}

if (failedTests.length > 0) {
  console.log("\n===== FAILED TEST ANALYSIS =====");

  for (const fail of failedTests) {
    console.log(`\nTest  : ${fail.title}`);
    console.log(`File  : ${fail.file}`);
    console.log(`Status: ${fail.status}`);
    console.log(`Error : ${fail.error}`);

    if (fail.error.includes("toHaveText")) {
      console.log("Possible Reason: Text mismatch in UI.");
    } else if (fail.error.includes("toBeVisible")) {
      console.log("Possible Reason: Expected element is not visible.");
    } else if (fail.error.includes("toHaveURL")) {
      console.log("Possible Reason: Page navigation failed.");
    } else if (fail.error.includes("toBeLessThan")) {
      console.log("Possible Reason: API response time exceeded threshold.");
    } else if (fail.error.includes("content-type")) {
      console.log("Possible Reason: API header validation failed.");
    } else if (fail.error.includes("expect")) {
      console.log("Possible Reason: Assertion mismatch.");
    } else {
      console.log("Possible Reason: Needs manual investigation.");
    }
  }
} else if (flaky === 0) {
  console.log("\nAll tests passed. No debugging needed.");
}

export {};
