import { tmpdir } from 'node:os'
import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const PORT = 3210
const isCI = Boolean(process.env.CI)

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
    // A new shop for every run, away from the one used by hand.
    env: { APP_URL: `http://localhost:${PORT}`, DATABASE_FILE: path.join(tmpdir(), `mini-shop-e2e-${Date.now()}`, 'shop.db') },
  },
})
