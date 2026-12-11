# Coding standards

Conventions for code and tests in Vanerejsen, checked at review. The rules that steer every change (architecture, boundaries, test-first) are in [AGENTS.md](AGENTS.md).

## Code style

- **Simple over clever.** This is a course project: code must be readable by people who don't know it.
- Small files, one thing per file. Plain functions over classes in the backend.
- Comments in English, only where the code needs explaining – a rule's source, a date gotcha.
- Error messages to the user are short Danish sentences: `'Navnet må højst være 40 tegn.'`
- UI: touch targets of at least 44 px, a visible focus outline, WCAG AA contrast, and animations that respect `prefers-reduced-motion`.

## Tests

Name tests as a sentence describing the behaviour, and keep each test to one behaviour:

```ts
// Backend: node:test + node:assert/strict
test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});
```

- Tests sit next to the code: `*.test.ts` in the backend, `*.spec.ts` in the frontend.
- Game rules are tested on the pure functions in `engine.ts` with plain data and a fixed `TODAY` – never the system clock.
- API routes are tested with `supertest` against `createApp(openDatabase(':memory:'))`, as in `routes/checkins.test.ts`. When the result depends on the time of day, fix the clock with `mock.timers.enable({ apis: ['Date'], now })` from `node:test` and `mock.timers.reset()` after each test.
- Pages and components are tested through what the user sees and clicks, with `HttpTestingController` for the API, as in `pages/today/today-page.spec.ts`.
- A test written from an acceptance criterion starts with a comment naming it: `// AC2: Afkrydsninger kl. 9.00 eller senere tæller ikke.`

## Documentation

- HTML documents in `Docs/` are written in Danish for course participants and must print well – on paper and as PDF. Give each one an `@media print` block with `@page { size: A4; }`: black text on white, no menus or navigation, light code blocks that wrap, no element split across pages (`break-inside: avoid` on tables, code and boxes), headings kept with their text, collapsed `<details>` opened, and external link URLs shown after the link.
- Skill pages for humans live in `Docs/Skill-descriptions-for-humans/`, one per skill. Update the page when the skill changes.
