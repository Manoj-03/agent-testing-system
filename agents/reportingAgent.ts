const fs = require("fs");

const resultsPath = "reports/results.json";
const testCasesPath = "data/testCases.json";
const outputPath = "reports/final-report.html";
const historyDir = "reports/history";

if (!fs.existsSync(resultsPath)) {
  console.log("No results.json found. Run tests first.");
  process.exit(1);
}

if (!fs.existsSync(testCasesPath)) {
  console.log("No testCases.json found. Run planner first.");
  process.exit(1);
}

if (!fs.existsSync(historyDir)) {
  fs.mkdirSync(historyDir, { recursive: true });
}

const results = JSON.parse(fs.readFileSync(resultsPath, "utf-8"));
const testCases = JSON.parse(fs.readFileSync(testCasesPath, "utf-8"));

const testCaseMap: any = {};
const requirementMap: any = {};

for (const tc of testCases) {
  testCaseMap[tc.id] = tc;

  if (!requirementMap[tc.requirementId]) {
    requirementMap[tc.requirementId] = [];
  }

  requirementMap[tc.requirementId].push(tc.id);
}

let total = 0;
let passed = 0;
let failed = 0;
let skipped = 0;
let flaky = 0;

let totalDuration = 0;

const rows: string[] = [];
const requirementStatusMap: any = {};

function getTestCaseId(title: string) {
  const match = title.match(/TC_[A-Z]+_\d+/);
  return match ? match[0] : "";
}

function getFinalStatus(resultsArray: any[]) {
  const statuses = resultsArray.map((r: any) => r.status);

  const isFlaky =
    statuses.includes("passed") &&
    statuses.some((s: string) => s !== "passed");

  if (isFlaky) {
    return "flaky";
  }

  return resultsArray[resultsArray.length - 1]?.status || "unknown";
}

function processSuites(suites: any[]) {
  for (const suite of suites || []) {
    if (suite.suites) {
      processSuites(suite.suites);
    }

    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        total++;

        const resultsArray = test.results || [];

        const finalStatus = getFinalStatus(resultsArray);

        const lastResult =
          resultsArray[resultsArray.length - 1] || {};

        const error = lastResult?.error?.message || "";

        const duration = lastResult?.duration || 0;

        totalDuration += duration;

        if (finalStatus === "passed") {
          passed++;
        } else if (finalStatus === "skipped") {
          skipped++;
        } else if (finalStatus === "flaky") {
          flaky++;
        } else {
          failed++;
        }

        const testCaseId = getTestCaseId(spec.title);

        const testCase = testCaseMap[testCaseId];

        const requirementId =
          testCase?.requirementId || "N/A";

        const priority =
          testCase?.priority || "N/A";

        const testType =
          testCase?.testType || "N/A";

        const tags = testCase?.tags
          ? testCase.tags.join(", ")
          : "N/A";

        if (!requirementStatusMap[requirementId]) {
          requirementStatusMap[requirementId] = [];
        }

        requirementStatusMap[requirementId].push(
          finalStatus
        );

        rows.push(`
          <tr>
            <td>${requirementId}</td>
            <td>${priority}</td>
            <td>${testType}</td>
            <td>${tags}</td>
            <td>${spec.title}</td>
            <td>${suite.file || ""}</td>
            <td>${duration}</td>
            <td class="${finalStatus}">
              ${finalStatus}
            </td>
            <td><pre>${error}</pre></td>
          </tr>
        `);
      }
    }
  }
}

processSuites(results.suites);

const averageDuration =
  total > 0
    ? (totalDuration / total).toFixed(2)
    : 0;

const totalRequirements =
  Object.keys(requirementMap).length;

const coveredRequirements = Object.keys(
  requirementStatusMap
).filter(reqId => reqId !== "N/A").length;

let passedRequirements = 0;
let failedRequirements = 0;

for (const reqId of Object.keys(
  requirementStatusMap
)) {
  if (reqId === "N/A") continue;

  const statuses = requirementStatusMap[reqId];

  const hasFailure = statuses.some(
    (status: string) =>
      status !== "passed" &&
      status !== "flaky"
  );

  if (hasFailure) {
    failedRequirements++;
  } else {
    passedRequirements++;
  }
}

const runTimestamp = new Date().toISOString();

const safeTimestamp = runTimestamp
  .replace(/:/g, "-")
  .replace(/\./g, "-");

const runId = `RUN_${safeTimestamp}`;

const historyData = {
  runId,
  runTimestamp,
  total,
  passed,
  failed,
  skipped,
  flaky,
  totalDuration,
  averageDuration,
  totalRequirements,
  coveredRequirements,
  passedRequirements,
  failedRequirements
};

const historyPath =
  `${historyDir}/run-${safeTimestamp}.json`;

fs.writeFileSync(
  historyPath,
  JSON.stringify(historyData, null, 2)
);

const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Agent Test Report</title>

  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 30px;
      background: #f7f7f7;
    }

    h1, h2 {
      color: #333;
    }

    .summary {
      display: flex;
      gap: 20px;
      margin-bottom: 25px;
      flex-wrap: wrap;
    }

    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      min-width: 180px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
      text-align: center;
    }

    .passed {
      color: green;
      font-weight: bold;
    }

    .failed, .timedOut, .unknown {
      color: red;
      font-weight: bold;
    }

    .flaky {
      color: purple;
      font-weight: bold;
    }

    .skipped {
      color: orange;
      font-weight: bold;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }

    th, td {
      padding: 12px;
      border: 1px solid #ddd;
      vertical-align: top;
      font-size: 14px;
    }

    th {
      background: #333;
      color: white;
    }

    pre {
      white-space: pre-wrap;
      font-size: 12px;
    }

    .run-info {
      background: white;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }
  </style>
</head>

<body>

  <h1>Agent-Based Test Execution Report</h1>

  <div class="run-info">
    <p><strong>Run ID:</strong> ${runId}</p>
    <p><strong>Run Time:</strong> ${runTimestamp}</p>
    <p><strong>History File:</strong> ${historyPath}</p>
  </div>

  <h2>Test Execution Summary</h2>

  <div class="summary">

    <div class="card">
      <h2>${total}</h2>
      <p>Total Tests</p>
    </div>

    <div class="card">
      <h2>${passed}</h2>
      <p>Passed Tests</p>
    </div>

    <div class="card">
      <h2>${failed}</h2>
      <p>Failed Tests</p>
    </div>

    <div class="card">
      <h2>${skipped}</h2>
      <p>Skipped Tests</p>
    </div>

    <div class="card">
      <h2>${flaky}</h2>
      <p>Flaky Tests</p>
    </div>

    <div class="card">
      <h2>${averageDuration} ms</h2>
      <p>Average Duration</p>
    </div>

  </div>

  <h2>Requirement Coverage Summary</h2>

  <div class="summary">

    <div class="card">
      <h2>${totalRequirements}</h2>
      <p>Total Requirements</p>
    </div>

    <div class="card">
      <h2>${coveredRequirements}</h2>
      <p>Covered Requirements</p>
    </div>

    <div class="card">
      <h2>${passedRequirements}</h2>
      <p>Passed Requirements</p>
    </div>

    <div class="card">
      <h2>${failedRequirements}</h2>
      <p>Failed Requirements</p>
    </div>

  </div>

  <h2>Detailed Test Results</h2>

  <table>
    <thead>
      <tr>
        <th>Requirement ID</th>
        <th>Priority</th>
        <th>Test Type</th>
        <th>Tags</th>
        <th>Test Name</th>
        <th>File</th>
        <th>Duration (ms)</th>
        <th>Status</th>
        <th>Error</th>
      </tr>
    </thead>

    <tbody>
      ${rows.join("")}
    </tbody>
  </table>

</body>
</html>
`;

fs.writeFileSync(outputPath, html);

console.log(`Final report generated: ${outputPath}`);

console.log(
  `Run history saved: ${historyPath}`
);

export {};
