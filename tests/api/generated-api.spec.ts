
import { test, expect } from "@playwright/test";
import { ENV } from "../../config/env";

const Ajv = require("ajv");
const testData = require("../../data/testData.json");
const userSchema = require("../../schemas/api/user.schema.json");
const postSchema = require("../../schemas/api/post.schema.json");

const ajv = new Ajv();


test("TC_API_001 - Get User by ID @smoke @api @user", async ({ request }) => {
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

test("TC_API_002 - Create Post @smoke @api @post", async ({ request }) => {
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

test("TC_API_003 - Get User by Invalid ID @negative @api @user", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.get(`${ENV.apiBaseUrl}/users/999999`);

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(404);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();


});

test("TC_API_004 - Create Post without Title @negative @api @post", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.post(`${ENV.apiBaseUrl}/posts`, {
    data: testData.api.createPostMissingTitle
  });

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(201);

  expect(response.headers()["content-type"]).toContain("application/json");

  const body = await response.json();

  expect(body.body).toBe(testData.api.createPostMissingTitle.body);
  expect(body.userId).toBe(testData.api.createPostMissingTitle.userId);
});

test("TC_API_005 - Update Post using PUT @regression @api @post", async ({ request }) => {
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

test("TC_API_006 - Partially Update Post using PATCH @regression @api @post", async ({ request }) => {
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

test("TC_API_007 - Delete Post using DELETE @regression @api @post", async ({ request }) => {
  const startTime = Date.now();

  const response = await request.delete(`${ENV.apiBaseUrl}/posts/1`);

  const responseTime = Date.now() - startTime;

  expect(responseTime).toBeLessThan(3000);
  expect(response.status()).toBe(200);

  
});
