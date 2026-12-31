import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function gotoDesktop(page: Page) {
  await page.goto("/");
  await page.mouse.click(1, 1);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).not.toBeVisible();
}

/** Simulates SRS E2E test 5's "database unreachable" case deterministically,
 * regardless of whether this machine's own .env.local happens to have a
 * working MONGODB_URI (on a dev box with real credentials configured, the
 * request would otherwise just succeed). */
async function simulateDbDown(page: Page) {
  await page.route("**/api/postcards*", (route) =>
    route.fulfill({ status: 503, body: "{}" }),
  );
}

test.describe("Visitors' Gallery", () => {
  test("opens from the desktop and shows a friendly state when the database is unreachable (SRS E2E 5)", async ({
    page,
  }) => {
    await simulateDbDown(page);
    await gotoDesktop(page);
    await page
      .getByRole("button", { name: "Open Visitors' Gallery" })
      .dblclick();

    // The rest of the desktop still works, and the gallery itself fails
    // softly with a retry instead of crashing.
    await expect(
      page.getByText("The gallery couldn't load right now."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  });

  test("drawing, writing and previewing a postcard works end to end up to Send", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page
      .getByRole("button", { name: "Open Visitors' Gallery" })
      .dblclick();

    await page.getByRole("button", { name: "Draw a postcard" }).click();

    const canvas = page.getByRole("img", { name: "Postcard drawing canvas" });
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    if (!box) {
      throw new Error("canvas has no bounding box");
    }
    // Draw a short stroke with the default pen tool.
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y + 60, { steps: 5 });
    await page.mouse.up();

    const flipButton = page.getByRole("button", { name: "Flip and write →" });
    await expect(flipButton).toBeEnabled();
    await flipButton.click();

    await page.getByLabel("Your name").fill("Test Visitor");
    await page.getByLabel("Message").fill("Hello from the e2e suite!");

    const previewButton = page.getByRole("button", { name: "Preview →" });
    await expect(previewButton).toBeEnabled();
    await previewButton.click();

    await expect(page.getByText("Test Visitor")).toBeVisible();
    await expect(page.getByText("Hello from the e2e suite!")).toBeVisible();
    // Send stays disabled until Turnstile hands back a real token, which it
    // never will in this headless run with no live site key context — so
    // deliberately not clicking Send here (no real submission network call).
    await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  test("has no serious accessibility violations, including its failed-to-load state (SRS 15)", async ({
    page,
  }) => {
    await simulateDbDown(page);
    await gotoDesktop(page);
    await page
      .getByRole("button", { name: "Open Visitors' Gallery" })
      .dblclick();
    await expect(
      page.getByText("The gallery couldn't load right now."),
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
