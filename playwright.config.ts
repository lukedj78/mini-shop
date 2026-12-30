import { tmpdir } from 'node:os'
import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

// Two copies can be tested at the same time on one machine: a port each, and one each for the assistant, which the build fixes:
// `export E2E_PORT=3211 EVE_NEXT_PRODUCTION_PORT=4275`, then `pnpm build && pnpm test:e2e`.
const PORT = Number(process.env.E2E_PORT ?? 3210)
const isCI = Boolean(process.env.CI)
// A new shop for every run, away from the one used by hand. The tests read the same address, to make a code expire.
const DATABASE_FILE = (process.env.E2E_DATABASE_FILE ??= path.join(tmpdir(), `mini-shop-e2e-${Date.now()}`, 'shop.db'))

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: 0,
  reporter: isCI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // For a machine with its own Chromium, where `playwright install` can't run.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    env: { APP_URL: `http://localhost:${PORT}`, DATABASE_FILE },
  },
})
