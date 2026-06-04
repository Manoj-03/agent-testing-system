
import { test, expect } from "@playwright/test";
import { ENV } from "../../config/env";

const testData = require("../../data/testData.json");


test("TC_UI_001 - Valid Login @smoke @ui @login", async ({ page }) => {
  const uiBaseUrl = ENV.uiBaseUrl;

  await page.goto(`${uiBaseUrl}/`);
  await page.locator("#user-name").fill(testData.ui.validUser.username);
  await page.locator("#password").fill(testData.ui.validUser.password);
  await page.locator("#login-button").click();

  await expect(page).toHaveURL(/inventory/);
  await expect(page.locator(".inventory_list")).toBeVisible();
});

test("TC_UI_002 - Invalid Login @smoke @ui @login", async ({ page }) => {
  const uiBaseUrl = ENV.uiBaseUrl;

  await page.goto(`${uiBaseUrl}/`);
  await page.locator("#user-name").fill(testData.ui.invalidUser.username);
  await page.locator("#password").fill(testData.ui.invalidUser.password);
  await page.locator("#login-button").click();

  await expect(page.locator(".error-message-container")).toBeVisible();
  await expect(page.locator("[data-test=\"error\"]")).toContainText(testData.ui.invalidLoginError);
});
