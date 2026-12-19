import AxeBuilder from "@axe-core/playwright";
import {
  test,
  expect,
  start,
  next,
  buildShortRoute,
  LESSONS,
} from "./fixtures";
import type { Page } from "@playwright/test";

const THEMES = [
  { name: "light", settings: {} },
  { name: "dark", settings: { theme: "dark" } },
  { name: "high contrast", settings: { contrast: true } },
  { name: "dark, high contrast", settings: { theme: "dark", contrast: true } },
];

async function expectNoViolations(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`,
  );
  expect(summary, `axe violations on ${where}`).toEqual([]);
}

// Without motion, fade-in feedback is fully opaque when axe measures contrast.
test.use({ reducedMotion: "reduce" });

for (const theme of THEMES) {
  test(`no axe violations on any screen (${theme.name})`, async ({
    page,
    pageErrors,
  }) => {
    void pageErrors;
    await page.addInitScript((s) => {
      localStorage.setItem("fyw-settings", JSON.stringify(s));
    }, theme.settings);

    await page.goto("/");
    await expectNoViolations(page, "the welcome screen");
    await start(page);

    for (const title of LESSONS) {
      if (title === "Build your route") await buildShortRoute(page);
      await expectNoViolations(page, title);
      await next(page);
    }
    await expectNoViolations(page, "the trip plan");

    await page
      .getByRole("button", { name: "Display settings" })
      .first()
      .click();
    await expectNoViolations(page, "the settings dialog");
  });
}
