const fs = require("fs");

const requirementsPath = "data/requirements.txt";
const outputPath = "data/testCases.json";

if (!fs.existsSync(requirementsPath)) {
  console.log("requirements.txt not found.");
  process.exit(1);
}

const requirementsText = fs.readFileSync(requirementsPath, "utf-8");

function parseSectionLine(line: string) {
  const separatorIndex = line.indexOf(":");

  if (separatorIndex === -1) {
    return null;
  }

  const action = line.slice(0, separatorIndex).trim();
  const value = line.slice(separatorIndex + 1).trim();

  if (value.includes("=")) {
    const separatorIndex = value.indexOf(" = ");

    const left = value.slice(0, separatorIndex);
    const right = value.slice(separatorIndex + 3);

    return {
        action,
        selector: left.trim(),
        value: right.trim()
    };
  }

  return {
    action,
    value
  };
}

function parseRequirements(text: string) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block: string) => block.trim())
    .filter(Boolean);

  return blocks.map((block: string) => {
    const lines = block
      .split("\n")
      .map((line: string) => line.trim())
      .filter(Boolean);

    const requirementId = lines[0];

    const data: any = {
      requirementId,
      steps: [],
      assertions: []
    };

    let currentSection = "";

    for (const line of lines.slice(1)) {
      if (line === "steps:") {
        currentSection = "steps";
        continue;
      }

      if (line === "assertions:") {
        currentSection = "assertions";
        continue;
      }

      if (currentSection === "steps") {
        const parsedStep = parseSectionLine(line);

        if (parsedStep) {
          data.steps.push(parsedStep);
        }

        continue;
      }

      if (currentSection === "assertions") {
        const parsedAssertion = parseSectionLine(line);

        if (parsedAssertion) {
          data.assertions.push(parsedAssertion);
        }

        continue;
      }

      const separatorIndex = line.indexOf(":");

      if (separatorIndex === -1) continue;

      const key = line.slice(0, separatorIndex).trim();
      const value = line.slice(separatorIndex + 1).trim();

      data[key] = value;
    }

    return data;
  });
}

function generateTestCaseId(type: string, index: number) {
  const prefix = type === "UI" ? "TC_UI" : "TC_API";
  return `${prefix}_${String(index).padStart(3, "0")}`;
}

function generateTitle(req: any) {
  if (req.type === "UI") {
    return req.scenario || req.expected || req.requirementId;
  }

  if (req.type === "API") {
    return `${req.method} ${req.endpoint}`;
  }

  return req.expected || req.requirementId;
}

const parsedRequirements = parseRequirements(requirementsText);

console.log("Requirements parsed:");

for (const req of parsedRequirements) {
  console.log(`${req.requirementId}: ${req.expected || ""}`);
}

let uiCounter = 1;
let apiCounter = 1;

const testCases = parsedRequirements.map((req: any) => {
  const type = req.type;

  let id = "";

  if (type === "UI") {
    id = generateTestCaseId("UI", uiCounter);
    uiCounter++;
  } else if (type === "API") {
    id = generateTestCaseId("API", apiCounter);
    apiCounter++;
  } else {
    id = `TC_UNKNOWN_${Date.now()}`;
  }

  return {
    id,
    requirementId: req.requirementId,
    type: req.type,
    feature: req.feature || "",
    scenario: req.scenario || "",
    title: generateTitle(req),
    url: req.url || "",
    steps: req.steps || [],
    assertions: req.assertions || [],
    method: req.method || "",
    endpoint: req.endpoint || "",
    bodyKey: req.bodyKey || "",
    expectedStatus: req.expectedStatus
      ? Number(req.expectedStatus)
      : undefined,
    schema: req.schema || "",
    expectedFields: req.expectedFields
      ? req.expectedFields
          .split(",")
          .map((field: string) => field.trim())
      : [],
    priority: req.priority || "Medium",
    tags: req.tags
      ? req.tags
          .split(",")
          .map((tag: string) => tag.trim())
      : [],
    testType: req.tags?.includes("negative")
      ? "Negative"
      : req.tags?.includes("regression")
        ? "Regression"
        : "Smoke",
    expectedResult: req.expected || ""
  };
});

fs.writeFileSync(
  outputPath,
  JSON.stringify(testCases, null, 2)
);

console.log("Test cases generated successfully");
console.log(`Total test cases: ${testCases.length}`);

export {};
