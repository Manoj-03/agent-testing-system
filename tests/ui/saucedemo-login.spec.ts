// tests/ui/saucedemo-login.spec.ts
import { test } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";

test.skip("TC_UI_001 - Login with valid credentials", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.login("standard_user", "secret_sauce");
  await loginPage.verifyProductsPage();
});

test.skip("TC_UI_002 - Login with invalid credentials", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.login("wrong_user", "wrong_password");
  await loginPage.verifyErrorMessage();
});