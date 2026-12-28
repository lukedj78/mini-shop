---
name: verify-web
description: Prove on the running app that a feature of Mini Shop's website works. Use it before saying that a page, the cart, the payment, the sign-in or the orders work, and to reproduce a reported bug.
---

# Verify Mini Shop (web)

This manual is for the next agent, read cold mid-task: it takes you from the app switched off to a saved proof and back to switched off. Features are in [`features/`](features/README.md), one per PRD story.

## Launch

```bash
.claude/skills/verify-web/scripts/launch.sh
```

It runs `pnpm dev --port 3300` with an empty database in a temporary folder, and records the process, the port, the folder and the commit in `.verification/run.json`. The first request creates the tables and fills the catalogue. It is ready when the catalogue shows its projects, which is what the script waits for, not when the port answers. It needs Node 24 and `pnpm install`; no key and no `.env` file. The same command is `verify-mini-shop` in `.claude/launch.json`, which uses the database in `data/` instead of an empty one.

A port other than 3300: `VERIFY_PORT=3301`.

## Doctor

```bash
.claude/skills/verify-web/scripts/doctor.sh
```

It checks that the recorded process is alive, that the commit has not moved, that the database is there, and that both the shop and the assistant's process answer.

## Drive

The repository's own Playwright, by accessible name, one journey at a time:

```bash
node .claude/skills/verify-web/scripts/drive.mjs us-1 <<'JS'
await page.goto('/')
await shot('catalogue')
JS
```

The steps get `page`, `context`, `expect`, `shot(name)` (a picture and the accessibility tree), `rows(sql)` (reads the database), `signIn(email?)` (by code, as `ada@example.com` unless told otherwise) and `newVisitor()` (a page in another browser). `--phone` uses a phone. Where Playwright's browser cannot be installed, set `CHROMIUM_PATH` to a Chromium.

Names are those of the Italian site; the English one is the same address after `/en`.

## Evidence

Proof goes to `.verification/evidence/<UTC timestamp>/`, which git ignores, and survives Cleanup.

- Exercise the real user path: never a test-only endpoint or an internal setter.
- Capture the action and the state it produced, not only the final screen.
- Verify the side effects too: the row written, the file created, the message sent.
- Mocks only where a production boundary already isolates the external system.
- A dry-run or test mode is verified by observing what it really skips, never trusted by its name.
- Never weaken a journey to make it pass: a missing precondition is a failure, written down.

Here a proof is what `drive.mjs` leaves in its folder: `log.txt` with the outcome, the errors of the browser's console and the rows read, and a picture with its accessibility tree for each `shot`. An amount is proven by the page and by the row in `orders` or `cart_lines` (cents) together. A page's layout is measured with the `app-verification` skill's `render_probe.mjs`, in both languages, for example on `http://localhost:3300/cart` and `http://localhost:3300/en/cart`.

## Cleanup

```bash
.claude/skills/verify-web/scripts/stop.sh
```

It stops the recorded process group and removes the temporary database. `.verification/evidence/` stays.

## Isolation

One development server per working copy: Next refuses a second one in the same folder. To run two shops, use another `git worktree` with its own `VERIFY_PORT`; each run has its own database. This manual never drives an instance that `launch.sh` did not start.
