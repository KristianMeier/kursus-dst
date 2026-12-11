# Vanerejsen

A small, gamified habit app (XP, levels, streaks, badges) used as the demo project in the course "Github Copilot - Brug af skills - Del 1". **It runs only locally**: no login, no cloud, no AI. [Docs/Input/SPEC.md](Docs/Input/SPEC.md) is the whole specification – if something isn't there, don't build it; ask.

## Stack

- Node.js 24+. `Backend/` is Express 5 + TypeScript run directly by Node (type stripping, no build step), with SQLite through the built-in `node:sqlite`. `Frontend/` is Angular (standalone components, signals, Router) on port 4200, proxying `/api` to the backend on `127.0.0.1:3000`.
- Tests: `node --test` + `supertest` in the backend, Angular CLI with Vitest in the frontend.

## Commands

Run all of these before handing work back:

```powershell
cd Backend;  npm test; npm run typecheck; npm run lint; npm run test:coverage
cd Frontend; npm test -- --watch=false; npm run lint
```

- On Windows, use `npm.cmd` instead of `npm` if PowerShell blocks scripts (`npm.ps1 cannot be loaded`), e.g. `npm.cmd test`.
- `npm run test:coverage` must show full coverage for `src/game/`.
- Fix formatting with `npm run format` in the project you touched.

## Code and tests

Code style and test conventions are in [CODING_STANDARDS.md](CODING_STANDARDS.md). Read it before writing tests and when reviewing a diff.

- **Tests come from the acceptance criteria, written before the implementation** (the `/dst-to-tests` skill, which `/dst-implement` runs in a subagent). When implementing, don't change those tests – if one looks wrong, stop and ask.
- Backend tests use a real in-memory database (`openDatabase(':memory:')`), not mocks. Frontend tests stub HTTP with `HttpTestingController`.

## Architecture

| Where | Does | Must not |
|---|---|---|
| `Backend/src/routes/` | One router per API area: validate input, call the db and game code, map to HTTP | Contain SQL or game rules |
| `Backend/src/validation/` | Small validators from `validators.ts`, Danish error messages | Touch the database |
| `Backend/src/db/` | All SQL, as prepared statements with `?` | Make game decisions |
| `Backend/src/game/` | Pure functions; the rules in `engine.ts`, the numbers in `config.ts`. "Today" is a parameter | Use the database or the system clock |
| `Frontend/src/app/` | `pages/` (one folder per page), `components/`, `services/` (one per API area) | Use a UI library – plain CSS with the variables in `src/styles.css` |

- Game state is never stored; it is computed from the check-ins every time.
- Only TypeScript that can be stripped: no `enum`, no `namespace`, no parameter properties. Import with the `.ts` extension and `import type` for types.

## Boundaries

- Code and identifiers in **English**; UI text and error messages to the user in **Danish**.
- **No AI calls, no external APIs, no network calls out of the computer.** The backend listens on `127.0.0.1` only.
- TypeScript `strict`, no `any`.

## Minimum rules

- You may run build, tests and formatting, and change code in this folder.
- Start from a task the user gives you in the chat. Do only what the task asks. Don't go looking for tasks in `Opgaver.md` or elsewhere – the user pastes the one they want.
- **Don't use git** – no branches, commits or merges. The work happens directly in the folder; the user reviews your changes and decides what to keep.
- Don't change `.vscode/`, the ESLint/TypeScript config or add npm packages without agreement.

If a task seems to require crossing one of these, stop and ask.

## When to stop

Stop, say what is blocking you, and wait for the user when:

- **The task has no acceptance criteria**, or they are too vague to test, and the user hasn't approved any. Never write tests or code without them.
- **The spec you were given doesn't exist.** Say so at once – don't guess what the task says.
- **The same step has failed twice.** Don't try a third time, and don't delete and rewrite the same file again. Describe what you tried and what is in the way.

**Gotcha:** dates are local `YYYY-MM-DD` strings, but `created_at` on check-ins is an ISO timestamp in UTC.

## Skills

Tasks with steps are skills in `.agents/skills/`. Read the matching `SKILL.md` before starting. The flow for one task – each step leaves a file that the next session builds on:

| # | Session | Run | Leaves behind |
|---|---|---|---|
| 0 | Human | Pick a task, e.g. from `Opgaver.md`, or think of one | |
| 1 | A | `/dst-start-task` with the task pasted or described – it drafts acceptance criteria if there are none, and runs `/dst-grill-me` and `/dst-to-spec` itself | `.scratch/<slug>/spec.md` with the task and its acceptance criteria |
| 2 | B – new chat | `/dst-implement` with the spec path – it runs `/dst-to-tests` in a subagent first, unless you add `--notest` | The tests and `.scratch/<slug>/tests.md`, then the code – the tests unchanged – and retro suggestions |
| 3 | Human | Review the changed files and keep or undo them | |

- `/dst-grill-me`, `/dst-to-spec` and `/dst-to-tests` can still be run on their own.
- Specs, test lists and other drafts go in `.scratch/` – it is not part of the app.

