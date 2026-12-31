import { defineConfig, devices } from "@playwright/test";

// Overridable so a local run can target a spare port (e.g. E2E_PORT=3001)
// instead of 3000, which is usually occupied by a dev server someone's
// already running — reuseExistingServer below would otherwise silently
// attach to that instead of this suite's own build.
const PORT = process.env.E2E_PORT ?? "3000";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  // A rare flake shows up only under 2-worker contention on this dev
  // machine (confirmed by hand: the same click succeeds reliably run
  // sequentially or via a standalone script) — one local retry absorbs it
  // without masking a real failure, which would still fail twice.
  retries: process.env.CI ? 2 : 1,
  reporter: "html",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
