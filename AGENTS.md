<!-- BEGIN:git-flow -->
# Git: this project uses git-flow

- `main` is production: every commit on it is a tagged release. `develop` is where work is integrated.
- Start every task from an up-to-date `origin/develop`, on its own branch (`feature/`, `fix/`, `chore/`, `docs/`…),
  in its own worktree when several agents work at once. The pull request's base is `develop`, never `main`.
- Only `release/X.Y.Z` (cut from `develop`) and `hotfix/X.Y.Z` (cut from `main`) enter `main`. After the merge
  GitHub tags and publishes `vX.Y.Z` by itself (check that it did), then back-merge `main` into `develop` through `backmerge/X.Y.Z`.
- When the last issue planned for a version is on `develop`, check that it is ready (the `git-flow` skill,
  `references/release-readiness.md`) and propose the release to the user: what is in, what is out, how each check
  stands. No release branch, tag or merge into `main` before their yes.
- To bring `develop` into your task's branch: rebase, then push with `--force-with-lease --force-if-includes`, if only
  you work on it and its review has not started; otherwise merge `develop` into it. Never rebase any other kind of branch.
- Merge commits only: no squash, no rebase merge, no force-push on a long-lived branch.
- A fix needed on another line is moved with `git cherry-pick -x`, never by merging `develop` down.
- A refusal from the gate, a hook or GitHub is answered by fixing the branch. No `--no-verify`, no `--admin`, no
  edit to `.github/git-flow/`, the workflow, the hooks or the rulesets: if a rule looks wrong, stop and ask the user.
- Merge a pull request only with `python3 .github/git-flow/gitflow.py merge --repo <owner/name> --pr <n>`: it checks and merges in one
  step, and merges nothing when it refuses. `ready`, same options, only checks. Never `gh pr merge`, the API, a GitHub tool or the
  website instead: where GitHub enforces nothing, this is what stops a bad merge.
- When it says that the pull request changes the check itself, the user presses Merge on GitHub. Their yes in chat does not
  let an agent do it: give them the link.
- Merge ordinary work into `develop` yourself once it is green, without asking, and say so in one line.
  What `feature-build` built with nobody there waits for the user's yes, one for each pull request, unless `.github/git-flow/agent-merges.json` holds their
  permission: then `merge --by-permission`, and what that refuses is the user's. That file is theirs: never write their words for them.
  Ask first, in chat, when it changes money, personal data or access, the database, a rule of the product or what agents
  obey (this file, `CLAUDE.md`, skills), and for every release. `merge` stops on what it recognises by name; a product rule only you can recognise. In doubt, ask.
- Right after the merge, delete the branch: `merge` also prints that command, or why the branch stays. `main`, `develop` and
  `support/*` are never deleted; `release/*` and `hotfix/*` only once tagged and back-merged; a branch another open
  pull request is based on only after that one points elsewhere.
- Turning the rulesets on: the user does it.

Procedures: the `git-flow` skill. The rules as code: `.github/git-flow/gitflow.py`.
<!-- END:git-flow -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:design-system-lint -->
# Design-system lint

After making changes, run the lint and fix what it reports. `@shadcn/lint` names the token or
variant to use instead — a raw colour points at a declared theme colour, `rounded-full` on a
`<Button>` points at its variants. Follow the message rather than silencing it. A class that keeps
needing an exception is a token or a variant DESIGN.md is missing: raise it instead.

No cap. `npm run lint` fails on any error in the tree and on any warning in a file this branch changes (`scripts/lint-changed.mjs`): a file you touch, you leave clean. `npm run lint:debt` counts the warnings left elsewhere; the number only goes down, and a pull request says where it stands.

Do not edit the vendored primitives to silence a finding there.
<!-- END:design-system-lint -->

<!-- BEGIN:primitives-first -->
# UI: only the primitives (golden rule 3, «the primitive renders the design»)

Every piece of UI is a primitive from `components/ui/`: list that directory and read
design-md-to-app's `references/primitives-first.md` (pattern → primitive) before writing any component. No
hand-written `<button>`, `<label>`, `<input>`, `<a>`, `<hr>`, `<img>`, `<details>`, no hand-written ARIA role
(tab, radio, menu…), and no `div`/`span` whose classes redraw a Card, Badge, Alert or Separator. When a board
(or a screen already approved) looks different from the primitive, **tune the primitive** — its `cva`
variants and the DESIGN.md tokens it reads, a new variant in DESIGN.md first — until it matches pixel by pixel
(converting an existing screen: screenshot before and after, pixel diff at zero). Never accept the drift,
never rebuild the look with classes at the call site; the board changes only when the user changes the
design. **When no primitive can render it without a fork, stop and ask the user**; never write the element
by hand, never `eslint-disable`. Allowed raw: an element passed as a primitive's `render` (or
under `asChild`), an `<a>` styled by `buttonVariants` (download, `tel:`, `mailto:`), a hidden or file input,
an sr-only table, an exception recorded in the preset's `designExceptions` with its reason.

A write-time guard enforces it (`.claude/settings.json` → `scripts/guard/primitives-guard.mjs`): a Write or
Edit that adds hand-made UI is refused with the primitive to use, and an agent cannot finish with hand-made UI
added through the shell. That guard is a Claude Code hook: on another runtime (Codex, Cursor, Gemini) nothing
runs it, and the rule is followed by hand. The lint rule `design/no-handmade-ui` checks the whole tree. A green lint or a
screenshot that matches the board is not proof of conformity: a hand-made button identical to the board
passes both.
<!-- END:primitives-first -->

<!-- BEGIN:registry-intake -->
## Third-party registries

Items from a shadcn-format registry other than shadcn's own (`@ns/item`, a registry URL) are not
installed with `shadcn add` directly — a hook refuses it. (That hook is a Claude Code hook: on another
runtime nothing runs it, and these steps are followed by hand; `registry_intake.py check` and the
`set-phase` gate still catch what lands.) They go through registry intake:

1. `registry_intake.py review . @ns/item` — read-only report of files, npm deps, env vars and findings
2. **Stop and ask the user**, always, even for a clean review or when in a hurry: a new registry needs
   their yes before `registry_intake.py allow . @ns <url> --reason "..." --by <them>`, and the item needs
   their yes before `registry_intake.py approve . @ns/item --by <them>`. `--by` is the person who said
   yes, never the agent or the OS login. The hook asks them to confirm both commands.
3. `registry_intake.py install . @ns/item` — installs the snapshot, never the live URL

Blocking findings are fixed, ported by hand, or accepted one by one with a written reason. Imported
code has to pass the capped design lint; raising `--max-warnings` fails `registry_intake.py check`.

## Third-party agent skills

A skill is instructions this agent obeys, so the same hook refuses `npx skills add`, `skills update`
and `gh skill install`: read one with `registry_intake.py skill-review . <name|url>`, show the
report, and let the **user** run the install. `registry_intake.py skill-approve . <name> --by <them>`
then records who reviewed it and the sha256 of the text that landed, and `check` reports it if that
text later changes.
<!-- END:registry-intake -->

<!-- app-verification:start -->
## Proving a feature (app-verification)

Before saying a feature works, prove it on the running app with this project's verification manual: `.claude/skills/verify-web/`, `.claude/skills/verify-agent/`. Follow its Launch, Doctor, Drive, Evidence and Cleanup, then report what you did and where the evidence is. A journey that cannot be driven is reported as such, with the reason, never proven through a neighbouring one. Never drive or stop an instance you did not start.

A manual that still holds `<fill: …>` is a draft: prove the feature with the project's own browser tests or by hand, say so, and then fill the manual from what you did (`app-verification` §A manual still to fill).

A bug you find, by any road, goes through the `bug-triage` skill (`triage.py file`), never opened by hand on the tracker: that is where its origin, its screenshot and its severity come from.
<!-- app-verification:end -->
## Checking a page, writing its tests

- Before asking for a review of a page that shows projects, look at it with the tallest drawing (Razzo da scrivania) and the longest name
  (Ingranaggio a sedici denti), on a phone and on a computer.
- A browser test looks inside the list or the region it is about, by its accessible name, never through the whole page: another box added
  later must not break it.
- A change to how the assistant reads questions (`agent/lib/program.ts`): before asking for a review, compare its answers with those of
  `develop` on a few hundred questions, in both languages, and look at every one that changed. A word added for one loses another.

## Merging

- Run `gitflow.py ready` alone, never piped into another command, which hides its refusal. Merge only when it exits with 0.

<!-- BEGIN:scrum-flow -->
## Issues on GitHub: whoever does the work moves them

The board says what is happening now. Move the issue in the same step as the work, without being asked:

- **Before the first change**, a new feature as much as a bug: In Progress (the label `status: in progress`). It is the first step, not one to
  catch up on with the pull request: the user looks there to see who is on what. Already in progress by someone else: take another.
  A bug that `bug-fix` has taken carries `fix: in progress`, which counts the same.
- **Pull request opened**: In Review (the label `status: in review`), with `Closes #<n>` in the description. A part of the work: `Refs` instead.
- **Then say where it stands**, in one comment on the issue that is rewritten at each step, never a new one (`flow.py say`): the pull request, what
  is missing, what has to be decided. When a person has to choose, the merge included, also the label `needs decision`; off with the answer.
- **Merged** into the branch the work goes to: Done. Closing words alone do not always do it: check.
  With a test book (`docs/test-book/`) it is not Done yet: it stays open (the label `status: in testing`) until another agent has tried it on the
  running app. It works: the tester says what it tried and closes it. It does not: back to Todo with the reason. Nobody else closes it.
- **The user is told in the chat too**, at once and with the link, when something is ready for them, stops or changes direction; and again at the end of each
  turn until it is settled, because they can forget. The board alone tells nobody. The rule: `dev-flow`'s `references/telling-the-user.md`.
- **Stopped or dropped**: back to Todo, with a comment that says what is left.
- **Blocked**: the `blocked` label and a comment, `Waits for: <the issue, or the thing and by when>`.

How, and closing a sprint or the project: the `scrum` skill, `references/flow.md`.
<!-- END:scrum-flow -->
