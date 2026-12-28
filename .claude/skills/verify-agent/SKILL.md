---
name: verify-agent
description: Prove on the running app that Mini Shop's assistant and its MCP address work: which tools exist, what each returns, and to whom.
---

# Verify Mini Shop (agent)

This manual is for the next agent, read cold mid-task: it takes you from the app switched off to a saved proof and back to switched off. Features are in [`features/`](features/README.md), one per PRD story.

## Launch

This surface is served by the `web` surface: launch it with `.claude/skills/verify-web/` (its Launch section) and come back here once that manual's Doctor passes. It never starts on its own.

It answers under `/eve/v1` of the shop, on port 3300. A caller is known by the cookies of the shop: a session after signing in, otherwise the visitor cookie that the page sets before the first question. Without either, a request gets 401. `/eve/v1/mcp` needs no identity and offers the catalogue only. The model is `agent/lib/program.ts`, with fixed answers, so there is no key to set.

## Doctor

`.claude/skills/verify-web/scripts/doctor.sh`: it asks the assistant's process for `/eve/v1/health` too.

## Drive

Two ways, both real: the panel in the page, with `drive.mjs` as in `verify-web`, for the tools that need to know who is asking; and the MCP address, with any MCP client or `curl`, for `find_projects`. `pnpm test:agent` runs the evals in `evals/` against a server of its own: it is a quick check, not a proof on the running app.

## Evidence

Proof goes to `.verification/evidence/<UTC timestamp>/`, which git ignores, and survives Cleanup.

- Exercise the real user path: never a test-only endpoint or an internal setter.
- Capture the action and the state it produced, not only the final screen.
- Verify the side effects too: the row written, the file created, the message sent.
- Mocks only where a production boundary already isolates the external system.
- A dry-run or test mode is verified by observing what it really skips, never trusted by its name.
- Never weaken a journey to make it pass: a missing precondition is a failure, written down.

Here a proof is the answer in the panel (`shot` keeps the text) beside the rows it speaks of, read with `rows`; for MCP, the JSON of the answer.

## Cleanup

Cleanup is `verify-web`'s: this surface started nothing of its own.

Conversations are kept in `.eve/`, which git ignores. `pnpm db:reset` clears them, together with the database in `data/`: run it only with the shop stopped, and only if nobody needs that data.

## Isolation

As `verify-web`: one development server per working copy. `pnpm start` always puts the assistant on port 4274, so two production copies on one machine cannot run together.
