<!-- BEGIN:git-flow -->
# Git: this project uses git-flow

- `main` is production: every commit on it is a tagged release. `develop` is where work is integrated.
- Start every task from an up-to-date `origin/develop`, on its own branch (`feature/`, `fix/`, `chore/`, `docs/`…),
  in its own worktree when several agents work at once. The pull request's base is `develop`, never `main`.
- Only `release/X.Y.Z` (cut from `develop`) and `hotfix/X.Y.Z` (cut from `main`) enter `main`. After the merge:
  tag `vX.Y.Z`, then back-merge `main` into `develop` through `backmerge/X.Y.Z`.
- Merge commits only: no squash, no rebase merge, no force-push on a long-lived branch.
- A fix needed on another line is moved with `git cherry-pick -x`, never by merging `develop` down.
- A refusal from the gate, a hook or GitHub is answered by fixing the branch. No `--no-verify`, no `--admin`, no
  edit to `.github/git-flow/`, the workflow, the hooks or the rulesets: if a rule looks wrong, stop and ask the user.

Procedures: the `git-flow` skill. The rules as code: `.github/git-flow/gitflow.py`.
<!-- END:git-flow -->
