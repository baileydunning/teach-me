import { test, expect, heading, LESSONS } from "./fixtures";
import type { Page } from "@playwright/test";

const focusedText = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return (el?.getAttribute("aria-label") || el?.innerText || "").trim();
  });

/** Presses Tab until the focused control's name matches, or fails. */
async function tabTo(page: Page, name: RegExp, max = 300) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    if (name.test(await focusedText(page))) return;
  }
  throw new Error(`Could not reach ${name} with Tab`);
}

test("every lesson can be finished with the keyboard alone", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await page.goto("/");
  await tabTo(page, /Start exploring/);
  await page.keyboard.press("Enter");

  for (const title of LESSONS) {
    await expect(heading(page)).toHaveText(title);
    // Focus moves to the new heading, so screen readers announce the step.
    await expect(heading(page)).toBeFocused();
    if (title === "Build your route") {
      await tabTo(page, /^Elephant Hill Trailhead$/);
      await page.keyboard.press("Enter");
      await tabTo(page, /Chesler Park Trail/);
      await page.keyboard.press("Enter");
      await tabTo(page, /Skip and show me/);
      await page.keyboard.press("Enter");
      await tabTo(page, /Take this trail/);
      await page.keyboard.press("Enter");
    }
    await tabTo(page, /^(Continue|See your trip plan)/);
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("button", { name: /print/i })).toBeVisible();
});

test("the settings dialog works from the keyboard and returns focus", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await page.goto("/");
  await tabTo(page, /Display settings/);
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Display settings" });
  await expect(dialog).toBeVisible();
  // Choose Dark with the keyboard: Tab into the theme radios, arrow to Dark.
  // Browsers differ on where focus starts in a modal dialog (Chromium focuses
  // the dialog, Firefox the Done button), so Tab until a theme radio has focus.
  const themeFocused = () =>
    page.evaluate(
      () =>
        (document.activeElement as HTMLInputElement | null)?.name?.endsWith(
          "-theme",
        ) ?? false,
    );
  for (let i = 0; i < 5 && !(await themeFocused()); i++) {
    await page.keyboard.press("Tab");
  }
  expect(await themeFocused(), "a theme radio has focus").toBe(true);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Display settings" }),
  ).toBeFocused();
});
