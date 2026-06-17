import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_001 - API should return user details for valid user id. @smoke @api @user", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.get(`${ENV.apiBaseUrl}/users/1`);

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(200);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();

  const validateSchema = ajv.compile(userSchema);
  const isValidSchema = validateSchema(body);

  expect(isValidSchema, JSON.stringify(validateSchema.errors)).toBeTruthy();

  expect(body.id).toBeDefined();
  expect(body.email).toContain("@");
});
