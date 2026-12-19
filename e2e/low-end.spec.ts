import {
  test,
  expect,
  heading,
  start,
  next,
  buildTrip,
  LESSONS,
} from "./fixtures";

/**
 * Approximates a low-end school Chromebook on a busy network: 1366x768 screen
 * (set in playwright.config.ts), CPU slowed 4x and a slow connection. The
 * budgets are generous on purpose. They catch the app becoming unusable on
 * slow hardware, not small changes in speed.
 */
test.beforeEach(async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
});

test.describe.configure({ timeout: 120_000 });

test("the tutorial loads and starts quickly on a slow device", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  const began = Date.now();
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Start exploring" }),
  ).toBeVisible();
  expect(
    Date.now() - began,
    "time until the welcome screen is usable",
  ).toBeLessThan(10_000);

  await start(page);
});

test("the Lesson 1 slider keeps up on a slow device", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);
  const slider = page.getByLabel("Elevation to highlight");
  await slider.focus();

  for (let i = 0; i < 3; i++) {
    const before = await slider.getAttribute("aria-valuetext");
    const pressed = Date.now();
    await page.keyboard.press("ArrowRight");
    await expect(slider).not.toHaveAttribute("aria-valuetext", before ?? "");
    expect(
      Date.now() - pressed,
      "time for the diagram to follow the slider",
    ).toBeLessThan(1_000);
  }
});

test("a learner can reach their trip plan on a slow device", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);
  for (const title of LESSONS) {
    await expect(heading(page)).toHaveText(title);
    if (title === "Build your route") await buildTrip(page);
    if (title === "Find your campsite") {
      await page
        .getByRole("group", { name: "Campsites along your route" })
        .getByRole("button")
        .first()
        .click();
    }
    await next(page);
  }
  await expect(page.getByRole("button", { name: /print/i })).toBeVisible();
});
