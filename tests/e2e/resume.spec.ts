import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Resume (plain page)", () => {
  test("renders the accessible-alternative resume with a download link", async ({
    page,
  }) => {
    await page.goto("/resume");
    await expect(
      page.getByRole("heading", { name: "Lakshya Sharma" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Download PDF" })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
  });

  test("has no serious accessibility violations", async ({ page }) => {
    await page.goto("/resume");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
