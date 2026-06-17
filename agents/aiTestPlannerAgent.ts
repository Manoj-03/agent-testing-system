const fs = require("fs");
import { aiClient } from "../src/ai/aiClient";
const { testPlannerPrompt } = require("../src/ai/prompts/testPlannerPrompt");

const requirementsPath = "data/requirements.txt";
const schemaPath = "schemas/testCase.schema.json";
const outputPath = "data/testCases.json";

function normalizeUiStep(step: any) {
  const normalized = { ...step };

  if (
    ["goto", "click", "check", "uncheck", "waitFor", "upload"].includes(
      normalized.action
    ) &&
    !normalized.value &&
    normalized.selector
  ) {
    normalized.value = normalized.selector;
    delete normalized.selector;
  }

  return normalized;
}

function normalizeUiAssertion(assertion: any) {
  const normalized = { ...assertion };

  if (
    ["visible", "notVisible"].includes(normalized.action) &&
    !normalized.value &&
    normalized.selector
  ) {
    normalized.value = normalized.selector;
    delete normalized.selector;
  }

  if (normalized.action === "assertText") {
    normalized.action = "textContains";
  }

  return normalized;
}

function normalizeTestCase(tc: any) {
  const normalized = {
    feature: "",
    scenario: "",
    url: "",
    steps: [],
    assertions: [],
    method: "",
    endpoint: "",
    bodyKey: "",
    schema: "",
    expectedFields: [],
    ...tc
  };

  normalized.expectedResult =
    normalized.expectedResult ||
    normalized.expected ||
    normalized.title ||
    "";

  normalized.title =
    normalized.title ||
    normalized.expectedResult ||
    normalized.expected ||
    normalized.scenario ||
    normalized.feature ||
    "";

  normalized.tags = Array.isArray(normalized.tags)
    ? normalized.tags
    : [];

  if (
    normalized.tags.includes("negative") &&
    normalized.testType !== "Negative"
  ) {
    normalized.testType = "Negative";
  }

  if (normalized.type === "UI") {
    normalized.steps = Array.isArray(normalized.steps)
      ? normalized.steps.map(normalizeUiStep)
      : [];

    normalized.assertions = Array.isArray(normalized.assertions)
      ? normalized.assertions.map(normalizeUiAssertion)
      : [];
  }

  if (normalized.type === "API") {
    normalized.steps = [];
    normalized.assertions = Array.isArray(normalized.assertions)
      ? normalized.assertions
      : [];
  }

  return normalized;
}

function parseAiJson(response: string) {
  const cleaned = response
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("AI response did not contain a JSON object.");
  }

  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
}

async function main() {
  const requirements = fs.readFileSync(requirementsPath, "utf-8");
  const testCaseSchema = JSON.parse(fs.readFileSync(schemaPath, "utf-8"));

  const outputSchema = {
    type: "object",
    required: ["testCases"],
    properties: {
      testCases: {
        type: "array",
        items: testCaseSchema
      }
    },
    additionalProperties: false
  };

  const prompt = `
${testPlannerPrompt}

Requirements:

${requirements}

Return ONLY valid JSON matching this schema:

${JSON.stringify(outputSchema, null, 2)}
`;

  const response = await aiClient.generateResponse(prompt);

  const result = parseAiJson(response);

  if (!Array.isArray(result.testCases)) {
    throw new Error("AI response JSON must include a testCases array.");
  }

  const testCases = result.testCases.map(normalizeTestCase);

  fs.writeFileSync(outputPath, JSON.stringify(testCases, null, 2));

  console.log("Local AI test cases generated successfully");
  console.log(`Total test cases: ${testCases.length}`);
}

main().catch((error: any) => {
  console.error("Local AI planner failed:");
  console.error(error);
  process.exit(1);
});
