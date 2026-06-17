import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_005 - API should update post using PUT request. @regression @api @post @put", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.put(`${ENV.apiBaseUrl}/posts/1`, {
    data: testData.api.updatePost
  });

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(200);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();

  const validateSchema = ajv.compile(postSchema);
  const isValidSchema = validateSchema(body);

  expect(isValidSchema, JSON.stringify(validateSchema.errors)).toBeTruthy();

  expect(body.title).toBe(testData.api.updatePost.title);
  expect(body.body).toBe(testData.api.updatePost.body);
  expect(body.userId).toBe(testData.api.updatePost.userId);
});
