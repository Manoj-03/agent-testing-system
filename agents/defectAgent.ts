const fs = require("fs");

const resultsPath = "reports/results.json";
const outputPath = "reports/defects.json";

if (!fs.existsSync(resultsPath)) {
  console.log("No results.json found. Run tests first.");
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(resultsPath, "utf-8"));

const defects: any[] = [];

function getPossibleReason(error: string) {
  if (error.includes("Expected") && error.includes("Received")) {
    return "Assertion mismatch. Expected value and actual value are different.";
  }

  if (error.includes("toHaveText")) {
    return "Text mismatch in UI.";
  }

  if (error.includes("toBeVisible")) {
    return "Expected element is not visible.";
  }

  if (error.includes("toHaveURL")) {
    return "Page navigation failed.";
  }

  if (error.includes("toBeLessThan")) {
    return "API response time exceeded threshold.";
  }

  if (error.includes("content-type")) {
    return "API response header validation failed.";
  }

  if (error.includes("toBe")) {
    return "Expected and actual values are different.";
  }

  return "Needs manual investigation.";
}

function getSeverity(error: string) {
  if (error.includes("Expected") && error.includes("Received")) {
    return "High";
  }

  if (error.includes("toHaveURL") || error.includes("status")) {
    return "High";
  }

  if (error.includes("toBeLessThan")) {
    return "Medium";
  }

  if (error.includes("toBeVisible") || error.includes("toHaveText")) {
    return "Medium";
  }

  return "Low";
}

function parseAttachmentBody(body: any) {
  if (!body) return null;

  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return body;
    }
  }

  return body;
}

function getEvidence(result: any, error: string, file: string) {
  const evidence: any[] = [];

  for (const attachment of result?.attachments || []) {
    if (attachment.path) {
      evidence.push({
        type: "file-attachment",
        name: attachment.name,
        contentType: attachment.contentType,
        path: attachment.path
      });
    }

    if (attachment.body) {
      evidence.push({
        type: "inline-attachment",
        name: attachment.name,
        contentType: attachment.contentType,
        body: parseAttachmentBody(attachment.body)
      });
    }
  }

  if (evidence.length === 0) {
    evidence.push({
      type: "api-or-log-evidence",
      file,
      error,
      note: "No Playwright attachment found. For API tests, add test.info().attach() in generated tests."
    });
  }

  return evidence;
}

function getErrorMessage(result: any) {
  return (
    result?.error?.message ||
    result?.errors?.[0]?.message ||
    "No error message"
  );
}

function processSuites(suites: any[]) {
  for (const suite of suites || []) {
    if (suite.suites) {
      processSuites(suite.suites);
    }

    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const testStatus = test.status || "unknown";

        const failedResult =
          test.results?.find(
            (result: any) =>
              result.status === "failed" ||
              result.status === "timedOut" ||
              result.status === "interrupted"
          ) || null;

        const hasFailure =
          testStatus === "unexpected" ||
          testStatus === "failed" ||
          failedResult !== null;

        if (hasFailure) {
          const result = failedResult || test.results?.[0];
          const error = getErrorMessage(result);
          const file = suite.file || spec.file || "";

          defects.push({
            title: `Failure in ${spec.title}`,
            testName: spec.title,
            file,
            status: result?.status || testStatus,
            testStatus,
            severity: getSeverity(error),
            possibleReason: getPossibleReason(error),
            error,
            evidence: getEvidence(result, error, file),
            createdAt: new Date().toISOString()
          });
        }
      }
    }
  }
}

processSuites(results.suites);

fs.writeFileSync(outputPath, JSON.stringify(defects, null, 2));

if (defects.length === 0) {
  console.log("No defects found. defects.json created with empty list.");
} else {
  console.log(`Defect report generated: ${outputPath}`);
  console.log(`Total defects: ${defects.length}`);
}

export {};
