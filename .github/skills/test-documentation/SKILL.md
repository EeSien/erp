---
name: test-documentation
description: "Create or improve test cases and testing documentation only. Use when asked to write tests, add test coverage, plan a testing strategy, or document test setup and results."
argument-hint: "Optional: feature or test file to cover"
---

# Test Cases and Documentation Only

Use this skill to improve test coverage and explain how testing works without changing application behavior.

## Scope

- Allowed: test files, test fixtures, test-only configuration, README/testing documentation, and dedicated testing documentation.
- Not allowed: production source code, runtime configuration, dependencies, or application behavior.
- If a test reveals a production-code defect, report the finding and suggest a focused fix. Do not edit production code under this skill.

## Workflow

1. Inspect the feature implementation, existing test conventions, package scripts, and related documentation. Keep exploration limited to the requested feature.
2. Identify behavior and edge cases to test from observable requirements. Prefer meaningful boundary cases and failure responses over duplicating implementation details.
3. Add focused tests using the repository's existing framework and patterns. Do not introduce a new test framework or dependency unless the user specifically asks.
4. Update testing documentation with setup, exact test commands, coverage and limitations, and the distinction between unit, integration, and end-to-end checks where applicable.
5. Run the relevant tests and report what passed, what failed, and any production defects found. Never claim unrun tests passed.
6. Confirm the final diff contains only test-related and documentation changes. If a necessary production-code fix is requested, stop and ask to switch scope before applying it.

## Output Expectations

- Keep tests deterministic and isolated; clean up temporary resources.
- Assert externally visible behavior, returned values, errors, and status codes as appropriate.
- Keep documentation accurate to the current scripts and implemented tests. Label proposed future test layers as recommendations, not existing coverage.
