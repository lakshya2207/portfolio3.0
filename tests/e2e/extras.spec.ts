import { test, expect, type Page } from "@playwright/test";

async function gotoDesktop(page: Page) {
  await page.goto("/");
  await page.mouse.click(1, 1);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).not.toBeVisible();
}

test.describe("Files", () => {
  test("opens a project file and launches the Projects app (read-only tree)", async ({
    page,
  }) => {
    // Files is hidden from the desktop/Start menu/dock at the owner's
    // request, but still open-able by id (registry.tsx) — a deep link is
    // how a visitor (or this test) reaches it.
    await page.goto("/app/files");

    await expect(
      page.getByRole("button", { name: "ShopThumb.project" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "ShopThumb.project" }).click();
    await expect(page.getByRole("heading", { name: "Main" })).toBeVisible();
    // Opening Projects stacked a new window on top of Files; close it so
    // Files is reachable again for the next click.
    await page
      .getByRole("dialog", { name: "Projects" })
      .getByRole("button", { name: "Close" })
      .click();

    await page.getByRole("button", { name: "Resume.pdf" }).click();
    await expect(page.getByText("Download PDF")).toBeVisible();
  });
});

test.describe("Code", () => {
  test("shows the no-repos fallback instead of guessing a repo (no X-Frame-Options-safe repo chosen yet)", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page.getByRole("button", { name: "Open Code" }).dblclick();

    await expect(
      page.getByText("No repos are featured here yet."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "See my GitHub ↗" }),
    ).toBeVisible();
  });
});

test.describe("Browser", () => {
  test("blocks framing for sites that disallow it and embeds the ones verified to allow it", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page.getByRole("button", { name: "Open Browser" }).dblclick();

    // Default tab is GitHub, which sends X-Frame-Options: deny.
    await expect(
      page.getByText("GitHub doesn't allow embedding."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Open in new tab ↗" }),
    ).toBeVisible();

    // A tab verified to allow framing renders an iframe instead.
    await page.getByRole("tab", { name: "music-maala" }).click();
    await expect(page.locator('iframe[title="music-maala"]')).toBeVisible();
  });

  test("the search box opens Google in a new tab, never embedded", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page.getByRole("button", { name: "Open Browser" }).dblclick();

    await page.getByLabel("Search Google").fill("lakshya sharma");
    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      page.getByRole("button", { name: "Search" }).click(),
    ]);
    expect(popup.url()).toContain("google.com/search");
    await popup.close();
  });
});

test.describe("Terminal", () => {
  test("help, about, theme and clear behave as documented, with no eval", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page.getByRole("button", { name: "Open Terminal" }).dblclick();

    const input = page.getByLabel("Terminal command");
    await input.fill("help");
    await input.press("Enter");
    await expect(page.getByText("open <app>", { exact: false })).toBeVisible();

    await input.fill("theme orchard");
    await input.press("Enter");
    await expect(
      page.getByText("Switching to Orchard", { exact: false }),
    ).toBeVisible();
    // The switch is real, not just an acknowledgement: Orchard's top bar +
    // dock replace the Panes taskbar, which has no web-search box.
    await expect(page.getByPlaceholder("Search")).not.toBeVisible();

    await input.fill("theme panes");
    await input.press("Enter");
    await expect(page.getByPlaceholder("Search")).toBeVisible();

    await input.fill("1 + 1");
    await input.press("Enter");
    await expect(
      page.getByText("Command not found: 1", { exact: false }),
    ).toBeVisible();

    await input.fill("clear");
    await input.press("Enter");
    await expect(page.getByText("LakshyaOS terminal.")).not.toBeVisible();

    // Run last: opening About stacks a new window on top of the Terminal,
    // so nothing here types into the Terminal's input afterwards.
    await input.fill("about");
    await input.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Lakshya Sharma" }),
    ).toBeVisible();
  });
});

test.describe("Paint", () => {
  test("drawing enables Save PNG and Send as postcard, which hands the drawing to the Gallery", async ({
    page,
  }) => {
    await gotoDesktop(page);
    await page.getByRole("button", { name: "Open Paint" }).dblclick();

    const saveButton = page.getByRole("button", { name: "Save PNG" });
    const sendButton = page.getByRole("button", { name: "Send as postcard" });
    await expect(saveButton).toBeDisabled();
    await expect(sendButton).toBeDisabled();

    const canvas = page.getByRole("img", { name: "Postcard drawing canvas" });
    const box = await canvas.boundingBox();
    if (!box) {
      throw new Error("canvas has no bounding box");
    }
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y + 60, { steps: 5 });
    await page.mouse.up();

    await expect(saveButton).toBeEnabled();
    await expect(sendButton).toBeEnabled();

    // Clicking Send opens the Gallery itself (via the window store), landing
    // straight in the composer with the drawing already present, instead of
    // the empty wall.
    await sendButton.click();
    await expect(
      page.getByRole("button", { name: "Flip and write →" }),
    ).toBeEnabled();
  });
});
