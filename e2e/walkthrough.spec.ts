import {
  test,
  expect,
  heading,
  start,
  next,
  buildTrip,
  LESSONS,
} from "./fixtures";

test("a learner can go from the welcome screen to their trip plan", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);

  for (const title of LESSONS) {
    await expect(heading(page)).toHaveText(title);
    if (title === "Build your route") {
      await buildTrip(page);
      await expect(page.getByText(/out-and-back/i).first()).toBeVisible();
    }
    if (title === "Find your campsite") {
      const sites = page.getByRole("group", {
        name: "Campsites along your route",
      });
      await sites.getByRole("button").first().click();
    }
    await next(page);
  }

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /trip plan|Needles adventure/i,
  );
  await expect(page.getByText("Elephant Hill Trailhead").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /print/i })).toBeVisible();
});

test("a route only offers connected trails, and undo and start over work", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);
  for (let i = 0; i < 3; i++) await next(page);
  await expect(heading(page)).toHaveText("Build your route");

  // At the North Connector junction, only its three trails are offered.
  await page.getByRole("button", { name: "Elephant Hill Trailhead" }).click();
  await page.getByRole("button", { name: /North Connector junction/ }).click();
  await page.getByRole("button", { name: "Skip and show me" }).click();
  await page.getByRole("button", { name: "Take this trail" }).click();
  await expect(
    page.getByRole("button", { name: /to Elephant Hill Trailhead/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /to Chesler Park Trail and Elephant Canyon junction \(north\)/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /to Big Spring Canyon and North Connector junction/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Lower Red Lake Canyon/ }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Undo last step" }).click();
  // Undo took the route back to the trailhead, so its first trail is offered again.
  await expect(
    page.getByRole("button", {
      name: /to Chesler Park Trail and North Connector junction/,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(
    page.getByRole("button", { name: "Elephant Hill Trailhead" }),
  ).toBeVisible();
});

test("links back to earlier lessons go to the right lesson", async ({
  page,
  pageErrors,
}) => {
  void pageErrors;
  await start(page);
  // Skip ahead to the campsite lesson without a route.
  await page
    .getByRole("button", { name: /lesson 5, Find your campsite/ })
    .click();
  await page
    .getByRole("button", { name: "Back to building your route" })
    .click();
  await expect(heading(page)).toHaveText("Build your route");

  // From the trip plan, with no route yet.
  await page
    .getByRole("button", { name: /lesson 5, Find your campsite/ })
    .click();
  await next(page);
  await page.getByRole("button", { name: "Build one in Lesson 4" }).click();
  await expect(heading(page)).toHaveText("Build your route");

  // With a complete route but no campsite.
  await buildTrip(page);
  await page
    .getByRole("button", { name: /lesson 5, Find your campsite/ })
    .click();
  await next(page);
  await page.getByRole("button", { name: "Pick one in Lesson 5" }).click();
  await expect(heading(page)).toHaveText("Find your campsite");
});
