import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_002 - API should create post with valid payload. @smoke @api @post", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.post(`${ENV.apiBaseUrl}/posts`, {
    data: testData.api.createPost
  });

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(201);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();

  const validateSchema = ajv.compile(postSchema);
  const isValidSchema = validateSchema(body);

  expect(isValidSchema, JSON.stringify(validateSchema.errors)).toBeTruthy();

  expect(body.title).toBe(testData.api.createPost.title);
  expect(body.userId).toBe(testData.api.createPost.userId);
});
