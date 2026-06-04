const fs = require("fs");
const path = require("path");

const historyDir = "reports/history";
const outputPath = "reports/trend-report.html";

if (!fs.existsSync(historyDir)) {
  console.log("No history directory found.");
  process.exit(1);
}

const files = fs
  .readdirSync(historyDir)
  .filter((file: string) => file.endsWith(".json"))
  .sort();

if (files.length === 0) {
  console.log("No history files found.");
  process.exit(1);
}

let totalRuns = 0;

let totalPassRate = 0;
let totalFailureRate = 0;
let totalFlakyRate = 0;

let latestRun: any = null;

const runLabels: string[] = [];
const passRates: number[] = [];
const failureRates: number[] = [];
const flakyRates: number[] = [];
const totalTestsData: number[] = [];
const averageDurations: number[] = [];

const tableRows: string[] = [];

for (const file of files) {
  const filePath = path.join(historyDir, file);

  const runData = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  );

  totalRuns++;

  const totalTests = runData.total || 0;

  const passRate =
    totalTests > 0
      ? (runData.passed / totalTests) * 100
      : 0;

  const failureRate =
    totalTests > 0
      ? (runData.failed / totalTests) * 100
      : 0;

  const flakyRate =
    totalTests > 0
      ? (runData.flaky / totalTests) * 100
      : 0;

  totalPassRate += passRate;
  totalFailureRate += failureRate;
  totalFlakyRate += flakyRate;

  latestRun = runData;

  runLabels.push(runData.runId);
  passRates.push(Number(passRate.toFixed(2)));
  failureRates.push(Number(failureRate.toFixed(2)));
  flakyRates.push(Number(flakyRate.toFixed(2)));
  totalTestsData.push(totalTests);

  averageDurations.push(
    Number(runData.averageDuration || 0)
);

  tableRows.push(`
    <tr>
      <td>${runData.runId}</td>
      <td>${totalTests}</td>
      <td>${runData.passed}</td>
      <td>${runData.failed}</td>
      <td>${runData.skipped}</td>
      <td>${runData.flaky}</td>
      <td>${passRate.toFixed(2)}%</td>
      <td>${failureRate.toFixed(2)}%</td>
      <td>${flakyRate.toFixed(2)}%</td>
    </tr>
  `);
}

const averagePassRate =
  totalPassRate / totalRuns;

const averageFailureRate =
  totalFailureRate / totalRuns;

const averageFlakyRate =
  totalFlakyRate / totalRuns;

const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Agent Test Trend Report</title>

  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 30px;
      background: #f5f5f5;
    }

    h1, h2 {
      color: #333;
    }

    .summary {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      margin-bottom: 30px;
    }

    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      min-width: 180px;
      text-align: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }

    .chart-container {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }

    th, td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: center;
    }

    th {
      background: #333;
      color: white;
    }
  </style>
</head>

<body>

  <h1>Agent-Based Test Trend Dashboard</h1>

  <div class="summary">
    <div class="card">
      <h2>${totalRuns}</h2>
      <p>Total Runs</p>
    </div>

    <div class="card">
      <h2>${averagePassRate.toFixed(2)}%</h2>
      <p>Average Pass Rate</p>
    </div>

    <div class="card">
      <h2>${averageFailureRate.toFixed(2)}%</h2>
      <p>Average Failure Rate</p>
    </div>

    <div class="card">
      <h2>${averageFlakyRate.toFixed(2)}%</h2>
      <p>Average Flaky Rate</p>
    </div>
  </div>

  <div class="chart-container">
    <h2>Pass Rate Trend</h2>
    <canvas id="passChart"></canvas>
  </div>

  <div class="chart-container">
    <h2>Failure Rate Trend</h2>
    <canvas id="failureChart"></canvas>
  </div>

  <div class="chart-container">
    <h2>Flaky Rate Trend</h2>
    <canvas id="flakyChart"></canvas>
  </div>

  <div class="chart-container">
    <h2>Total Tests Trend</h2>
    <div class="chart-container">
        <h2>Average Execution Duration Trend</h2>
        <canvas id="durationChart"></canvas>
    </div>
    <canvas id="totalChart"></canvas>
  </div>

  <h2>Run History</h2>

  <table>
    <thead>
      <tr>
        <th>Run ID</th>
        <th>Total</th>
        <th>Passed</th>
        <th>Failed</th>
        <th>Skipped</th>
        <th>Flaky</th>
        <th>Pass %</th>
        <th>Failure %</th>
        <th>Flaky %</th>
      </tr>
    </thead>

    <tbody>
      ${tableRows.join("")}
    </tbody>
  </table>

  <script>
    const labels = ${JSON.stringify(runLabels)};

    new Chart(document.getElementById("passChart"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Pass Rate %",
          data: ${JSON.stringify(passRates)},
          borderWidth: 2
        }]
      }
    });

    new Chart(document.getElementById("failureChart"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Failure Rate %",
          data: ${JSON.stringify(failureRates)},
          borderWidth: 2
        }]
      }
    });

    new Chart(document.getElementById("flakyChart"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Flaky Rate %",
          data: ${JSON.stringify(flakyRates)},
          borderWidth: 2
        }]
      }
    });

    new Chart(document.getElementById("totalChart"), {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Total Tests",
          data: ${JSON.stringify(totalTestsData)},
          borderWidth: 2
        }]
      }
    });
    new Chart(document.getElementById("durationChart"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Average Duration (ms)",
          data: ${JSON.stringify(averageDurations)},
          borderWidth: 2
        }]
     }
    });
  </script>

</body>
</html>
`;

fs.writeFileSync(outputPath, html);

console.log("\n===== TEST EXECUTION TRENDS =====\n");

console.log(`Total Runs            : ${totalRuns}`);

console.log(
  `Average Pass Rate     : ${averagePassRate.toFixed(2)}%`
);

console.log(
  `Average Failure Rate  : ${averageFailureRate.toFixed(2)}%`
);

console.log(
  `Average Flaky Rate    : ${averageFlakyRate.toFixed(2)}%`
);

if (latestRun) {
  console.log("\n===== LAST RUN =====\n");

  console.log(`Run ID   : ${latestRun.runId}`);
  console.log(`Passed   : ${latestRun.passed}`);
  console.log(`Failed   : ${latestRun.failed}`);
  console.log(`Skipped  : ${latestRun.skipped}`);
  console.log(`Flaky    : ${latestRun.flaky}`);
}

console.log(`\nTrend dashboard generated: ${outputPath}`);

export {};
