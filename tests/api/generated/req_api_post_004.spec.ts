import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_006 - API should partially update post using PATCH request. @regression @api @post @patch", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.patch(`${ENV.apiBaseUrl}/posts/1`, {
    data: testData.api.patchPost
  });

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(200);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();

  expect(body.title).toBe(testData.api.patchPost.title);
});
