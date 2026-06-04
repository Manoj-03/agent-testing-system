const fs = require("fs");
const Ajv = require("ajv");

const testCasesPath = "data/testCases.json";
const schemaPath = "schemas/testCase.schema.json";

if (!fs.existsSync(testCasesPath)) {
  console.log("No testCases.json found. Run planner first.");
  process.exit(1);
}

if (!fs.existsSync(schemaPath)) {
  console.log("No testCase.schema.json found.");
  process.exit(1);
}

const testCases = JSON.parse(
  fs.readFileSync(testCasesPath, "utf-8")
);

const schema = JSON.parse(
  fs.readFileSync(schemaPath, "utf-8")
);

const ajv = new Ajv({
  allErrors: true
});

const validate = ajv.compile(schema);

const allowedUiSteps = ["goto", "fill", "click"];

const allowedUiAssertions = [
  "urlContains",
  "visible",
  "textContains"
];

const allowedApiMethods = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE"
];

let validCount = 0;
let invalidCount = 0;

function addError(errors: string[], message: string) {
  errors.push(message);
}

function validateUiStep(step: any, index: number, errors: string[]) {
  if (!allowedUiSteps.includes(step.action)) {
    addError(
      errors,
      `Unsupported UI step action at steps[${index}]: ${step.action}`
    );
    return;
  }

  if (step.action === "goto") {
    if (!step.value) {
      addError(
        errors,
        `Missing value for goto step at steps[${index}]`
      );
    }
  }

  if (step.action === "fill") {
    if (!step.selector) {
      addError(
        errors,
        `Missing selector for fill step at steps[${index}]`
      );
    }

    if (!step.value) {
      addError(
        errors,
        `Missing value for fill step at steps[${index}]`
      );
    }
  }

  if (step.action === "click") {
    if (!step.value) {
      addError(
        errors,
        `Missing selector value for click step at steps[${index}]`
      );
    }
  }
}

function validateUiAssertion(
  assertion: any,
  index: number,
  errors: string[]
) {
  if (!allowedUiAssertions.includes(assertion.action)) {
    addError(
      errors,
      `Unsupported UI assertion action at assertions[${index}]: ${assertion.action}`
    );
    return;
  }

  if (assertion.action === "urlContains") {
    if (!assertion.value) {
      addError(
        errors,
        `Missing value for urlContains assertion at assertions[${index}]`
      );
    }
  }

  if (assertion.action === "visible") {
    if (!assertion.value) {
      addError(
        errors,
        `Missing selector value for visible assertion at assertions[${index}]`
      );
    }
  }

  if (assertion.action === "textContains") {
    if (!assertion.selector) {
      addError(
        errors,
        `Missing selector for textContains assertion at assertions[${index}]`
      );
    }

    if (!assertion.value) {
      addError(
        errors,
        `Missing value for textContains assertion at assertions[${index}]`
      );
    }
  }
}

function validateApiTestCase(tc: any, errors: string[]) {
  if (!allowedApiMethods.includes(tc.method)) {
    addError(
      errors,
      `Unsupported API method: ${tc.method}`
    );
  }

  if (!tc.endpoint) {
    addError(errors, "Missing API endpoint");
  }

  if (tc.expectedStatus === undefined) {
    addError(errors, "Missing expectedStatus");
  }

  if (
    ["POST", "PUT", "PATCH"].includes(tc.method) &&
    !tc.bodyKey
  ) {
    addError(
      errors,
      `Missing bodyKey for ${tc.method} request`
    );
  }
}

function validateUiTestCase(tc: any, errors: string[]) {
  if (!Array.isArray(tc.steps) || tc.steps.length === 0) {
    addError(errors, "UI test must have at least one step");
  } else {
    tc.steps.forEach((step: any, index: number) => {
      validateUiStep(step, index, errors);
    });
  }

  if (
    !Array.isArray(tc.assertions) ||
    tc.assertions.length === 0
  ) {
    addError(errors, "UI test must have at least one assertion");
  } else {
    tc.assertions.forEach(
      (assertion: any, index: number) => {
        validateUiAssertion(assertion, index, errors);
      }
    );
  }
}

for (const tc of testCases) {
  const schemaValid = validate(tc);

  const customErrors: string[] = [];

  if (tc.type === "UI") {
    validateUiTestCase(tc, customErrors);
  }

  if (tc.type === "API") {
    validateApiTestCase(tc, customErrors);
  }

  if (schemaValid && customErrors.length === 0) {
    validCount++;
  } else {
    invalidCount++;

    console.log(`\nInvalid Test Case: ${tc.id}`);

    if (!schemaValid) {
      console.log(validate.errors);
    }

    if (customErrors.length > 0) {
      console.log(customErrors);
    }
  }
}

console.log("\n===== TEST CASE VALIDATION SUMMARY =====");
console.log(`Valid   : ${validCount}`);
console.log(`Invalid : ${invalidCount}`);

if (invalidCount > 0) {
  process.exit(1);
}

export {};
