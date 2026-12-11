---
name: dst-to-tests
description: Write failing tests from the acceptance criteria in a spec, before the implementation.
disable-model-invocation: true
---

<!-- Adapted for this course: acceptance criteria from the spec in .scratch/, node:test and Angular. No git: the tests are listed in tests.md instead of a test commit. -->

# Write tests from the acceptance criteria

The tests describe what the task asks for, not what the code happens to do. If the same agent writes both the code and the tests, the tests confirm the code – including its mistakes. So this skill always runs **in its own context**, separate from the one that implements: normally as a subagent that `/dst-implement` starts, or by hand in a new chat.

**As a subagent** you can't talk to the user. Where a step below says to show the user something or ask, put it in your report instead and go on; where it says stop, stop without writing `tests.md` and report why.

The course uses no git: don't run git commands, and don't create branches or commits.

Read the test conventions in `CODING_STANDARDS.md` before writing tests.

## Steps

1. **Get the acceptance criteria.** The user gives the path of a spec, e.g. `.scratch/early-bird-badge/spec.md` (list `.scratch/` – it may be left out of searches). The criteria are in its **Task** section, numbered AC1, AC2, … in Danish. **If the file is missing**, stop here and tell the user – don't guess the criteria or start writing tests.

   If there are no acceptance criteria, or they are too vague to test, **stop**. List what is unclear and ask the user. Don't invent behaviour.

   From the rest of the spec, read only the parts that describe behaviour and scope: the scope decisions, the answers to unclear criteria and the agreed seams. The acceptance criteria stay the source; the spec settles what they leave open. If the spec and the criteria disagree, ask the user.

2. **List the scenarios.** For each criterion, write down the scenarios to test: the normal case, the edges the criterion names, and the error cases it implies. For example, "5 check-ins before 9.00" gives: 4 is not enough, 5 is, 9.00 exactly doesn't count, and an undone check-in no longer counts.

   Show the user the list before writing the tests.

3. **Find what to test against.** You may read:
   - types, exported function signatures and API response shapes for the code under test;
   - existing tests and their helpers, to reuse test data and style.

   **Don't read function bodies** of the code the task changes. The tests must come from the criteria, not from the implementation.

4. **Decide where each criterion is tested**, following the Architecture section in `AGENTS.md`:

   | The criterion is about | Test it |
   |---|---|
   | Game rules: XP, streaks, badges, stages | The pure functions in `Backend/src/game/engine.ts`, in `engine.test.ts` |
   | What the API accepts and returns | The route with `supertest`, in `Backend/src/routes/*.test.ts` |
   | What the user sees or clicks: pages, buttons, texts, empty states | The page or component, in its `*.spec.ts` |

   One criterion can need tests in more than one place.

5. **Add stubs if the code doesn't exist yet.** Only the exported signature or type, with `throw new Error('Not implemented');` as the body – just enough for the tests to type-check. No logic.

6. **Write the tests** next to the code. Each test starts with a comment naming its criterion:

   ```ts
   // AC1: Badget "Morgenmenneske" gives ved 5 afkrydsninger før kl. 9.00.
   test('five check-ins before 9.00 earn the early bird badge', () => {
   ```

   **Update existing tests the criteria change.** Search the existing tests for behaviour the task changes – a count, a list, a text – and update them now, together with the new tests. Example: a new badge breaks a test that expects "all 8 badges". Name each one in the report.

7. **Run them and check they fail for the right reason:**

   ```powershell
   cd Backend;  npm run typecheck; npm test
   cd Frontend; npm test -- --watch=false
   ```

   The type check must pass, and every test of new behaviour must fail – with `Not implemented` or a failing assertion, not a type, import or `TypeError`. Assert that a thing exists before reading its fields, so a missing thing fails as an assertion. A test of new behaviour that passes already tests nothing new: fix or remove it. A **guard** – a test of an edge the criterion names, such as "exactly 9.00 does not count" – may pass already; keep it and mark it as a guard in the report.

8. **Save the test list** as `tests.md` next to the spec, e.g. `.scratch/early-bird-badge/tests.md`, before any implementation. It tells `/dst-implement` that the tests are written, and which files it may not change:

   ```markdown
   # Tests for <slug>

   ## Test files
   - `Backend/src/game/engine.test.ts` (changed)
   - `Frontend/src/app/pages/stats/stats-page.spec.ts` (new)

   ## Criterion → tests
   | Criterion | Tests |
   |---|---|
   | AC1 | five check-ins before 9.00 earn the early bird badge |
   | AC2 | a check-in at 9.00 exactly does not count (guard) |
   ```

9. **Report** to the user (or, as a subagent, to `/dst-implement`):
   - the scenario list from step 2;
   - a table: criterion → test names, with guards marked;
   - existing tests you updated, and why;
   - criteria you could not test, and why;
   - questions about unclear criteria;
   - the test files you wrote or changed, and the path of `tests.md`.

## Rules for the implementation that follows

- The implementation may not change these tests. If a test looks wrong, **stop and tell the user** – a human decides whether the test or the understanding of the task is wrong.
- A human approves every change to a test after `tests.md` is written. The test files are listed there, so the reviewer can check that the implementation left them alone.
