import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const Ajv = require("ajv");
const testData = require("../../../data/testData.json");
const userSchema = require("../../../schemas/api/user.schema.json");
const postSchema = require("../../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_003 - API should return 404 for invalid user id. @negative @api @user", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.get(`${ENV.apiBaseUrl}/users/999999`);

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(404);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();


});
