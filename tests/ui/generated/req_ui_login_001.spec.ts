import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const testData = require("../../../data/testData.json");


test("TC_UI_001 - User should login successfully with valid credentials. @smoke @ui @login", async ({ page }) => {
  const uiBaseUrl = "https://www.saucedemo.com";

  await page.goto(`${uiBaseUrl}/`);
  await page.locator("#user-name").fill(testData.ui.validUser.username);
  await page.locator("#password").fill(testData.ui.validUser.password);
  await page.locator("#login-button").click();

  await expect(page).toHaveURL(/inventory/);
  await expect(page.locator(".inventory_list")).toBeVisible();
});
