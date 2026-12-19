import {
  test,
  expect,
  heading,
  start,
  next,
  buildShortRoute,
  LESSONS,
} from "./fixtures";

test.describe("on a phone-sized screen", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("no screen scrolls sideways", async ({ page, pageErrors }) => {
    void pageErrors;
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
    await page.goto("/");
    expect(await overflow()).toBeLessThanOrEqual(0);
    await start(page);
    for (const title of LESSONS) {
      await expect(heading(page)).toHaveText(title);
      if (title === "Build your route") await buildShortRoute(page);
      expect(await overflow(), title).toBeLessThanOrEqual(0);
      await next(page);
    }
    expect(await overflow(), "trip plan").toBeLessThanOrEqual(0);
  });
});

test("metric units change the trip numbers, and settings survive a reload", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);
  for (let i = 0; i < 3; i++) await next(page);
  await buildShortRoute(page);
  const stats = page.getByText("Your trip so far").locator("..");
  // A number followed by "mi" (the pace note mentions "miles" in both modes).
  await expect(stats).toContainText(/\d mi(?![a-z])/);

  await page.getByRole("button", { name: "Display settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Display settings" });
  await dialog.getByLabel("Kilometers and meters").check();
  await dialog.getByLabel("Dark").check();
  await dialog.getByRole("button", { name: "Done" }).click();

  await expect(stats).toContainText(/\d km(?![a-z])/);
  await expect(stats).not.toContainText(/\d mi(?![a-z])/);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Display settings" }).click();
  await expect(page.getByLabel("Kilometers and meters")).toBeChecked();
});
