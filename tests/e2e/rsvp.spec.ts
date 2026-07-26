import { test, expect } from "@playwright/test";

test("guest opens their RSVP link, says yes with a plus-one, and sees a confirmation", async ({
  page,
}) => {
  await page.goto("/rsvp/guest-001");

  await page.getByTestId("rsvp-answer-yes").click();
  await page.getByTestId("rsvp-plus-ones-increment").click();
  await page.getByTestId("rsvp-submit").click();

  await expect(page.getByTestId("rsvp-confirmation")).toBeVisible();
  await expect(page.getByTestId("rsvp-confirmed-plus-ones")).toHaveText("1");
});

test("an unknown guest token 404s instead of rendering a form", async ({ page }) => {
  const response = await page.goto("/rsvp/not-a-real-guest");

  expect(response?.status()).toBe(404);
});
