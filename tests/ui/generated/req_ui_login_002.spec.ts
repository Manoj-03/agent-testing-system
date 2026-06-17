import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const testData = require("../../../data/testData.json");


test("TC_UI_002 - User should see error message for invalid credentials. @smoke @ui @login", async ({ page }) => {
  const uiBaseUrl = "https://www.saucedemo.com";

  await page.goto(`${uiBaseUrl}/`);
  await page.locator("#user-name").fill(testData.ui.invalidUser.username);
  await page.locator("#password").fill(testData.ui.invalidUser.password);
  await page.locator("#login-button").click();

  await expect(page.locator(".error-message-container")).toBeVisible();
  await expect(page.locator("[data-test=\"error\"]")).toContainText(testData.ui.invalidLoginError);
});
