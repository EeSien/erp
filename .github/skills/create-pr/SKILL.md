---
name: create-pr
description: "Prepare or create a GitHub pull request from the current branch. Use for PR, pull request, review request, or opening changes for merge."
argument-hint: "Optional: base branch or PR title"
---

# Create a Pull Request

Prepare a focused, reviewable pull request for the user's changes.

## Workflow

1. Inspect `git status --short --branch`, current branch, upstream, and base branch. Do not create a PR from the default branch; ask before creating a feature branch if needed.
2. Review the complete branch diff against the base, including uncommitted changes. Preserve unrelated user edits and identify any changes that should not be included.
3. Run relevant tests, build, and lint checks available in the repository. Do not claim checks passed unless they were run.
4. Check whether `CHANGELOG.md` has a dated entry for the current work. If it is missing or stale, update it using today's `## YYYY-MM-DD` format before committing or publishing; run the `git-push-changelog` workflow for any push.
5. Write a concise title and PR body with:
   - Summary of user-visible changes
   - Motivation/context
   - Testing performed and results
   - Relevant limitations, assumptions, or follow-up work
6. If the user asked only to prepare a PR, return the title and body without creating it. If the user explicitly asked to create/open it, check `gh auth status`, then use `gh pr create` with the correct base and head. Do not expose tokens or credentials.
7. Never merge, force-push, or modify branch protection settings unless explicitly requested.
8. Report the PR URL if created, or provide the ready-to-paste title and body if creation is blocked or not requested.
