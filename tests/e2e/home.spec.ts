import { expect, test } from "@playwright/test";

import { STRINGS } from "@/content/strings";

import { expectNoAxeViolations } from "./axe";

// The demo home page. When the first real screen replaces the demo, rewrite this spec for it.
test.describe("home page", { tag: "@smoke" }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows its main content and icon", async ({ page }) => {
    const main = page.getByRole("main");

    await expect(page).toHaveTitle(STRINGS.site.name);
    await expect(main.getByRole("heading", { level: 1, name: STRINGS.home.title })).toBeVisible();
    await expect(main.locator("header svg")).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test("starts with a skip link to the main content", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: STRINGS.layout.skipToContent })).toBeFocused();

    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: STRINGS.feedback.positiveLabel })).toBeFocused();
  });

  test("thanks the user for feedback", async ({ page }) => {
    const thumbsUp = page.getByRole("button", { name: STRINGS.feedback.positiveLabel });

    await thumbsUp.click();

    await expect(page.getByRole("status")).toHaveText(STRINGS.feedback.thanks);
    await expect(thumbsUp).toHaveAttribute("aria-pressed", "true");
    await expectNoAxeViolations(page);
  });
});
