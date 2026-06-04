// tests/api/reqres-users.spec.ts
import { test, expect } from "@playwright/test";

test.skip("TC_API_001 - Get user by valid ID", async ({ request }) => {
  const response = await request.get("https://jsonplaceholder.typicode.com/users/1");

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.id).toBe(1);
  expect(body.email).toContain("@");
});

test.skip("TC_API_002 - Create user", async ({ request }) => {
  const response = await request.post("https://jsonplaceholder.typicode.com/posts", {
    data: {
      title: "QA Automation",
      body: "Learning Playwright API testing",
      userId: 1
    }
  });

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.title).toBe("QA Automation");
  expect(body.userId).toBe(1);
});