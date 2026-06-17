import { test, expect } from "@playwright/test";
import { ENV } from "../../../config/env";

const testData = require("../../../data/testData.json");


test("TC_UI_003 - User should login, select a product, complete checkout, and finish the purchase successfully. @smoke @ui @checkout", async ({ page }) => {
  const uiBaseUrl = "https://www.saucedemo.com";

  await page.goto(`${uiBaseUrl}/`);
  await page.locator("#user-name").fill(testData.ui.validUser.username);
  await page.locator("#password").fill(testData.ui.validUser.password);
  await page.locator("#login-button").click();
  await page.locator(".inventory_item:first-child .btn_inventory").click();
  await page.locator(".shopping_cart_link").click();
  await page.locator("#checkout").click();
  await page.locator("#first-name").fill(testData.ui.checkoutUser.firstName);
  await page.locator("#last-name").fill(testData.ui.checkoutUser.lastName);
  await page.locator("#postal-code").fill(testData.ui.checkoutUser.postalCode);
  await page.locator("#continue").click();
  await page.locator("#finish").click();

  await expect(page).toHaveURL(/checkout-complete/);
  await expect(page.locator(".complete-header")).toBeVisible();
});
