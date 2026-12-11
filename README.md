# Vanerejsen – demo-app til "Github Copilot - Brug af skills - Del 1"

En lille, gamificeret vane-app (XP, niveauer, streaks og badges). Kører **kun lokalt** – ingen login, ingen cloud, ingen AI.

- `Backend/` – Express 5 + TypeScript + SQLite (Nodes indbyggede `node:sqlite`)
- `Frontend/` – Angular
- `Docs/` – manuskript til underviseren (åbn `Docs/kursusmateriale.html` i en browser), mailen til deltagerne inden kurset (`Docs/Inden-kurset.md`), dokumentation af koden, spillets regler og API'et (`Docs/dokumentation.html`), en kort forklaring på dansk af hver skill i `Docs/Skill-descriptions-for-humans/` og specifikationen i `Docs/Input/SPEC.md`. Alle HTML-filer kan printes eller gemmes som PDF.
- `Opgaver.md` – kursets opgaver. Kopiér en opgave ind i chatten efter `/dst-start-task`.

## AI-assisteret udvikling

[AGENTS.md](AGENTS.md) indeholder reglerne for Copilot, [CODING_STANDARDS.md](CODING_STANDARDS.md) kodestil og testkonventioner, og `.agents/skills/` arbejdsgangene fra opgave til færdig kode. Forløbet står i tabellen under "Skills" i `AGENTS.md`.

## Krav

Node.js **24 eller nyere** (`node -v`). Intet andet.

## Sådan startes appen

```bash
# Terminal 1
cd Backend
npm install
npm run seed      # valgfrit: demo-data
npm start         # http://127.0.0.1:3000

# Terminal 2
cd Frontend
npm install
npm start         # http://localhost:4200
```

Eller i VS Code: **Terminal → Run Task → Start alt**.

Åbn derefter http://localhost:4200.

## Test og lint

```bash
cd Backend  && npm test && npm run typecheck && npm run lint
cd Frontend && npm test && npm run lint
```

## Har du en ældre Node.js (20 eller 22)?

Appen bruger to ting, der først er stabile i Node 24: indbygget TypeScript (type stripping) og `node:sqlite`. Opgradér helst Node. Kan du ikke det:

1. `cd Backend && npm install better-sqlite3 tsx`
2. I `src/db/database.ts`: erstat `import { DatabaseSync } from 'node:sqlite'` med `import DatabaseSync from 'better-sqlite3'` (API'et `prepare/run/get/all/exec` er næsten det samme).
3. I `package.json`: skift `node src/...` ud med `tsx src/...` i scripts, og test med `tsx --test`.

`better-sqlite3` er en native pakke, så det kan kræve byggeværktøjer på computeren.
