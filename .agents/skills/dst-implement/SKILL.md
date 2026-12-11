---
name: dst-implement
description: "Write the tests in a subagent (/dst-to-tests), implement a task from its spec, then look back over the session (retro). Add --notest to skip the test subagent."
disable-model-invocation: true
---

<!-- Adapted from mattpocock/skills: reads the task from the spec in .scratch/, has /dst-to-tests write the tests in a subagent, keeps those tests unchanged, and ends with the retro that used to be a separate skill. No git: the user reviews the changed files in the chat. -->

Implement the task described in a spec. Usage: `/dst-implement <spec path> [--notest]`, e.g. `/dst-implement .scratch/early-bird-badge/spec.md`.

The course uses no git: don't run git commands, and don't create branches or commits. The work happens directly in the folder, and the user reviews the changed files.

## Steps

1. **Read the spec.** `.scratch/` may be left out of searches, so list the directory rather than search for it. The task and its acceptance criteria are in the **Task** section; state the title before starting. If the file is missing or there is no spec path, ask.

2. **Get the tests.** Look for `tests.md` next to the spec, e.g. `.scratch/early-bird-badge/tests.md`. `/dst-to-tests` writes it.
   - **`tests.md` exists:** the tests are written already. Use the test files it lists – go to step 3.
   - **No `tests.md`, no `--notest`:** run `/dst-to-tests` **in a subagent**, so the tests come from a context that hasn't seen your plans for the code. Give it only the spec path and this instruction: "Read `.agents/skills/dst-to-tests/SKILL.md` and follow it as a subagent." Don't read function bodies of the code under change before it is done, and don't steer which tests it writes. If no subagent tool is available, stop and ask the user to run `/dst-to-tests <spec path>` in a new chat.

     Show the user the subagent's report – scenarios, criterion → tests, guards, questions – and the test files it wrote or changed. **Wait until the user approves the tests** before writing code. When they approve, ask them to click **Keep** on the test files in the chat: a later change to a kept file shows up again in the chat's list of changed files, so the user can see it. If the subagent stopped or asked questions, pass them on and wait.

   - **`--notest`:** skip the subagent. Meant for small fixes and work without acceptance criteria. Write a focused failing test yourself before the code.

3. **Make the tests pass** – don't change, skip or delete them. The test files listed in `tests.md` are not yours to edit. If a test looks wrong, stop and tell the user.

4. **Build in small steps** at the seams the spec agreed on. Run single test files regularly (`node --test src/game/engine.test.ts` in `Backend`), and all the checks in the Commands section of `AGENTS.md` once at the end.

5. **Review your own changes** against the spec, `AGENTS.md` and `CODING_STANDARDS.md`.

6. **Hand over.** List every file you changed or added, say in one line what changed in each, and tell the user what to look at closely. Confirm that you didn't change the test files from step 2. The user reviews the changes in the chat – clicking a file shows its diff – and chooses Keep or Undo.

7. **Retro.** Look back over this session and suggest improvements to the agent's environment, following [RETRO.md](RETRO.md). Present the suggestions only – the user decides which to make. This step always runs; the work is done when the user has seen the suggestions.
