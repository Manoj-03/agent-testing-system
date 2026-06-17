import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_007 - API should delete post using DELETE request. @regression @api @post @delete", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.delete(`${ENV.apiBaseUrl}/posts/1`);

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(200);

  
});
