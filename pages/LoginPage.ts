// pages/LoginPage.ts
import { Page, expect } from "@playwright/test";
import { ENV } from "../config/env";

export class LoginPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto(ENV.uiBaseUrl);
  }

  async login(username: string, password: string) {
    await this.page.locator('[data-test="username"]').fill(username);
    await this.page.locator('[data-test="password"]').fill(password);
    await this.page.locator('[data-test="login-button"]').click();
  }

  async verifyProductsPage() {
    await expect(this.page.locator('[data-test="title"]')).toHaveText("Products");
  }

  async verifyErrorMessage() {
    await expect(this.page.locator('[data-test="error"]')).toBeVisible();
  }
}