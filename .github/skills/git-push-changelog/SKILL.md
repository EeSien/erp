---
name: git-push-changelog
description: "Prepare and push Git changes with a required dated CHANGELOG.md update. Use when asked to push, git push, publish commits, or prepare changes for pushing."
argument-hint: "Optional: branch or remote to push"
---

# Push Changes With Changelog

Use this workflow whenever the user asks to push or publish Git changes.

## Required Workflow

1. Confirm this is a Git repository and inspect `git status --short --branch`, the current branch, the configured upstream, and the outgoing commit range. Never assume a remote or branch.
2. Inspect the worktree and outgoing commits with `git diff`, `git diff --cached`, and `git log`. Keep existing user edits intact.
3. If there are changes to publish, update the root `CHANGELOG.md` before committing or pushing:
   - Use today's local date from `date +%F` as a heading exactly like `## YYYY-MM-DD`.
   - Add concise, user-facing bullets describing the actual changes. Do not list speculative work, secrets, or implementation noise.
   - Append under the current date if that heading already exists; do not replace older entries.
4. Run relevant tests and checks, then review the final diff, including the changelog.
5. Ensure the changelog update is included in the outgoing commit range. A dirty worktree cannot itself be pushed; do not claim uncommitted files were pushed.
6. Require the repository pre-push hook to be installed with `./scripts/setup-git-hooks.sh`. If the repo is not initialized, report that push cannot proceed and explain that Git initialization is needed first. Never silently bypass the hook.
7. Push only when the user explicitly requested a push. Use the actual configured upstream or the branch/remote the user specified. Do not force-push unless explicitly requested and confirmed.
8. Report the remote branch, changelog date, validation run, and push result. If blocked by missing credentials, remote, or repository setup, state the blocker plainly.

## Changelog Gate

The `.githooks/pre-push` hook is the deterministic enforcement layer. It rejects each outgoing ref unless the pushed commit range changes `CHANGELOG.md` and the committed file contains today's `## YYYY-MM-DD` heading. The skill must not bypass or disable this gate.
