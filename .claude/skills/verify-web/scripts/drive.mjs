#!/usr/bin/env node
// Runs the steps read from standard input in a real browser, against the shop launch.sh started:
//   drive.mjs <name> [--phone] <<'JS' … JS
// The steps get: page, context, expect, shot(name), rows(sql), signIn(email?) and newVisitor().
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { chromium, devices, expect } from '@playwright/test'
import Database from 'better-sqlite3'

const [name, ...flags] = process.argv.slice(2)
if (!name) throw new Error('Name the journey: drive.mjs us-1 <<JS')
const { port, data } = JSON.parse(readFileSync('.verification/run.json', 'utf8'))
const folder = path.join('.verification', 'evidence', new Date().toISOString().replace(/[:.]/g, '-') + `-${name}`)
mkdirSync(folder, { recursive: true })

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const visitor = () => browser.newContext({ ...devices[flags.includes('--phone') ? 'iPhone 15' : 'Desktop Chrome'], defaultBrowserType: undefined, baseURL: `http://localhost:${port}` })
const context = await visitor()
const page = await context.newPage()
const log = []
page.on('console', (message) => message.type() === 'error' && log.push(`console: ${message.text()}`))
page.on('pageerror', (error) => log.push(`page: ${error.message}`))

const shot = async (label) => {
  await page.screenshot({ path: path.join(folder, `${label}.png`), fullPage: true })
  writeFileSync(path.join(folder, `${label}.yml`), await page.locator('body').ariaSnapshot())
}
const rows = (sql) => {
  const db = new Database(path.join(data, 'shop.db'), { readonly: true })
  const found = db.prepare(sql).all()
  db.close()
  log.push(`${sql}\n${JSON.stringify(found, null, 2)}`)
  return found
}
/** Signs in with the code of the demo inbox, and says no to the passkey. */
const signIn = async (email = 'ada@example.com') => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  const code = (await page.getByTestId('inbox-code').textContent()).replace(/\s/g, '')
  await page.getByRole('textbox', { name: 'Codice' }).fill(code)
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page.getByRole('link', { name: 'Ordini' })).toBeVisible()
}
const newVisitor = async () => (await visitor()).newPage()

try {
  const steps = new Function('page', 'context', 'expect', 'shot', 'rows', 'signIn', 'newVisitor', `return (async () => {${readFileSync(0, 'utf8')}\n})()`)
  await steps(page, context, expect, shot, rows, signIn, newVisitor)
  log.push('PASSED')
} catch (error) {
  await shot('failure')
  log.push(`FAILED: ${error.message}`)
  process.exitCode = 1
} finally {
  writeFileSync(path.join(folder, 'log.txt'), log.join('\n\n'))
  await browser.close()
  console.log(`${log.at(-1)}\nEvidence: ${folder}`)
}
