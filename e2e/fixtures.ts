import { test as base, expect, type Page } from "@playwright/test";

const TILE_HOSTS = /nationalmap\.gov|opentopomap\.org/;

/**
 * A page with map tiles blocked and page errors collected. The app switches to
 * its local fallback maps, which is also what an offline learner would see.
 */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(TILE_HOSTS, (route) => route.abort());
    await provide(errors);
    expect(errors, "uncaught errors in the page").toEqual([]);
  },
});

export { expect };

export const heading = (page: Page) => page.locator("h1").first();

/** From the welcome screen, starts the tutorial. */
export async function start(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start exploring" }).click();
  await expect(heading(page)).toHaveText("Read the land");
}

export async function next(page: Page) {
  await page
    .getByRole("button", { name: /^(Continue|See your trip plan)/ })
    .click();
}

/** On the route lesson: Elephant Hill into Chesler Park, three trails, passing campsites. */
export async function buildShortRoute(page: Page) {
  await page.getByRole("button", { name: "Elephant Hill Trailhead" }).click();
  for (const to of [
    /North Connector junction/,
    /Elephant Canyon junction \(north\)/,
    /Devils Kitchen junction \(north\)/,
  ]) {
    await page.getByRole("button", { name: to }).first().click();
    await page.getByRole("button", { name: "Skip and show me" }).click();
    await page.getByRole("button", { name: "Take this trail" }).click();
  }
}

/** A complete out-and-back trip: into Chesler Park and back to Elephant Hill. */
export async function buildTrip(page: Page) {
  await buildShortRoute(page);
  for (const to of [
    /to Chesler Park Trail and Elephant Canyon junction \(north\)/,
    /to Chesler Park Trail and North Connector junction/,
    /to Elephant Hill Trailhead/,
  ]) {
    await page.getByRole("button", { name: to }).first().click();
    await page.getByRole("button", { name: "Skip and show me" }).click();
    await page.getByRole("button", { name: "Take this trail" }).click();
  }
}

export const LESSONS = [
  "Read the land",
  "Explore the Needles",
  "Find and plan your water",
  "Build your route",
  "Find your campsite",
];
