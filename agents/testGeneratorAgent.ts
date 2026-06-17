const fs = require("fs");

const testCases = JSON.parse(
  fs.readFileSync("data/testCases.json", "utf-8")
);

const generatedUiDir = "tests/ui/generated";
const generatedApiDir = "tests/api/generated";

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase();
}

function formatTags(tags: string[]) {
  if (!tags || tags.length === 0) {
    return "";
  }

  return tags.map(tag => `@${tag}`).join(" ");
}

function jsString(value: string) {
  return JSON.stringify(value);
}

function isTestDataReference(value: string) {
  return value.startsWith("ui.") || value.startsWith("api.");
}

function toTestDataReference(value: string) {
  return `testData.${value}`;
}

function getValueExpression(value: string) {
  if (isTestDataReference(value)) {
    return toTestDataReference(value);
  }

  return jsString(value);
}

function getSchemaVariable(schema: string) {
  if (schema === "user") return "userSchema";
  if (schema === "post") return "postSchema";
  return "";
}

function generateApiCall(tc: any) {
  const method = tc.method.toLowerCase();

  if (["post", "put", "patch"].includes(method)) {
    return `await request.${method}(\`\${ENV.apiBaseUrl}${tc.endpoint}\`, {
    data: testData.api.${tc.bodyKey}
  })`;
  }

  return `await request.${method}(\`\${ENV.apiBaseUrl}${tc.endpoint}\`)`;
}

function generateExpectedFieldAssertions(tc: any) {
  if (!tc.expectedFields || tc.expectedFields.length === 0) {
    return "";
  }

  return tc.expectedFields
    .map((field: string) => {
      if (tc.bodyKey) {
        return `  expect(body.${field}).toBe(testData.api.${tc.bodyKey}.${field});`;
      }

      if (field === "email") {
        return `  expect(body.${field}).toContain("@");`;
      }

      return `  expect(body.${field}).toBeDefined();`;
    })
    .join("\n");
}

function generateSchemaValidation(tc: any) {
  if (!tc.schema) {
    return "";
  }

  const schemaVariable = getSchemaVariable(tc.schema);

  if (!schemaVariable) {
    return "";
  }

  return `
  const validateSchema = ajv.compile(${schemaVariable});
  const isValidSchema = validateSchema(body);

  expect(isValidSchema, JSON.stringify(validateSchema.errors)).toBeTruthy();
`;
}

function generateUiStep(step: any, tc: any) {
  if (step.action === "goto") {
    return `  await page.goto(\`\${uiBaseUrl}${step.value}\`);`;
  }

  if (step.action === "fill") {
    const value = getValueExpression(step.value);

    return `  await page.locator(${jsString(step.selector)}).fill(${value});`;
  }

  if (step.action === "click") {
    return `  await page.locator(${jsString(step.value)}).click();`;
  }

  return `  // Unsupported step: ${jsString(JSON.stringify(step))}`;
}

function generateUiAssertion(assertion: any) {
  if (assertion.action === "urlContains") {
    return `  await expect(page).toHaveURL(/${assertion.value}/);`;
  }

  if (assertion.action === "visible") {
    return `  await expect(page.locator(${jsString(assertion.value)})).toBeVisible();`;
  }

  if (assertion.action === "textContains") {
    const value = getValueExpression(assertion.value);

    return `  await expect(page.locator(${jsString(assertion.selector)})).toContainText(${value});`;
  }

  return `  // Unsupported assertion: ${jsString(JSON.stringify(assertion))}`;
}


function buildUiTestFile(tc: any) {
  const uiBaseUrl = tc.url
    ? jsString(tc.url)
    : "ENV.uiBaseUrl";

  const steps = tc.steps
    .map((step: any) => generateUiStep(step, tc))
    .join("\n");

  const assertions = tc.assertions
    .map((assertion: any) => generateUiAssertion(assertion))
    .join("\n");

  return `import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const testData = require("../../../data/testData.json");


test("${tc.id} - ${tc.title} ${formatTags(tc.tags)}", async ({ page }) => {
  const uiBaseUrl = ${uiBaseUrl};

${steps}

${assertions}
});
`;
}

function buildApiTestFile(tc: any) {
  const apiCall = generateApiCall(tc);
  const schemaValidation = generateSchemaValidation(tc);
  const fieldAssertions = generateExpectedFieldAssertions(tc);

  return `import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("${tc.id} - ${tc.title} ${formatTags(tc.tags)}", async ({ request }) => {
  const startTime = Date.now();

  const response = ${apiCall};

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(${tc.expectedStatus});

  ${
    tc.method !== "DELETE"
      ? `expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();
${schemaValidation}
${fieldAssertions}`
      : ""
  }
});
`;
}

fs.rmSync(generatedUiDir, { recursive: true, force: true });
fs.rmSync(generatedApiDir, { recursive: true, force: true });
fs.mkdirSync(generatedUiDir, { recursive: true });
fs.mkdirSync(generatedApiDir, { recursive: true });

fs.rmSync("tests/ui/generated-login.spec.ts", { force: true });
fs.rmSync("tests/api/generated-api.spec.ts", { force: true });

let generatedUiCount = 0;
let generatedApiCount = 0;

for (const tc of testCases) {
  if (!tc.requirementId && !tc.id) {
    continue;
  }

  const fileName = sanitizeFileName(tc.requirementId || tc.id);

  if (tc.type === "UI") {
    const filePath = `${generatedUiDir}/${fileName}.spec.ts`;
    fs.writeFileSync(filePath, buildUiTestFile(tc));
    console.log(`Generated ${filePath}`);
    generatedUiCount++;
    continue;
  }

  if (tc.type === "API") {
    const filePath = `${generatedApiDir}/${fileName}.spec.ts`;
    fs.writeFileSync(filePath, buildApiTestFile(tc));
    console.log(`Generated ${filePath}`);
    generatedApiCount++;
  }
}

console.log(
  `Playwright test files generated successfully: ${generatedUiCount} UI file(s), ${generatedApiCount} API file(s)`
);

export {};
