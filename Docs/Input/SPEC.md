# SPEC.md – Github Copilot - Brug af skills - Del 1

> En lille, gamificeret vane-app som webapp, der bruges som demo-projekt på kurset **"Github Copilot - Brug af skills - Del 1"**.
> Appen kører **kun lokalt** på deltagernes egne computere. **Ingen AI, ingen login, ingen cloud.**
>
> Dette dokument er hele specifikationen. Byg trin for trin (afsnit 11). Står noget ikke her, bygges det ikke.
> Er noget uklart eller i modstrid: **stop og spørg**.

---

## 1. Formål

1. **En demo, der virker på alle kursuscomputere** med kun Node.js installeret – ingen database-server, ingen Docker, ingen konti, ingen API-nøgler.
2. **Let at forstå på 10 minutter** – lille kodebase, tydelig struktur, gode navne, så kursusdeltagerne kan arbejde videre i den med GitHub Copilot.
3. **Sjov at klikke rundt i** – vaner bliver til XP, niveauer, streaks og badges.

### Ikke-mål
- AI-funktioner af enhver art (ingen kald til Claude, OpenAI eller lignende).
- Login, brugere, roller.
- Deployment, Docker, cloud-database.
- Mobilapp. (Websiden skal dog fungere fint på en smal skærm.)
- Eksterne API'er (ingen Open Food Facts, ingen FCDB-import).

---

## 2. Mappestruktur

```
Kursus-v2/
├─ Docs/          # SPEC.md (dette dokument) + evt. kursusnoter
├─ Frontend/      # Angular-appen
├─ Backend/       # Express + SQLite
├─ README.md      # kort: hvad er det, og hvordan startes det
└─ .gitignore     # node_modules, dist, Backend/data/*.db
```

**Valgfrit, men anbefalet til kurset** (filer i roden, ikke nye mapper med kode):
- `.vscode/extensions.json` – anbefalede udvidelser (GitHub Copilot, GitHub Copilot Chat, Angular Language Service, ESLint, Prettier, SQLite-viewer).
- `.vscode/tasks.json` – opgaven **"Start alt"**, der starter backend og frontend i hver sin terminal.
- `.vscode/launch.json` – debug-konfigurationer for backend (Node) og frontend (Chrome/Edge).
- `AGENTS.md` – projektets regler til Copilot (sprog, struktur, testkrav). Indholdet kan tages fra afsnit 12. `.github/copilot-instructions.md` henviser blot til den.

---

## 3. Tech stack

| Del | Valg | Noter |
|---|---|---|
| Runtime | **Node.js 24 LTS eller nyere** | Tjek med `node -v`. Bruges til både backend og Angular CLI. |
| Backend | **Express 5** + **TypeScript** | Køres direkte med Nodes indbyggede TypeScript-understøttelse (type stripping) – **intet build-trin**. Brug kun TypeScript-syntaks, der kan "strippes" (ingen `enum`, ingen `namespace`, ingen parameter properties). Verificér i Node-dokumentationen for den installerede version. |
| Database | **SQLite via Nodes indbyggede `node:sqlite`** | Ingen native npm-pakke, der skal kompileres – virker på låste firmacomputere. Databasen er én fil: `Backend/data/app.db`, oprettes automatisk ved første start. |
| Frontend | **Angular** (nyeste stabile version), standalone components, signals, Angular Router | Oprettes med Angular CLI. Dev-server på port 4200 med proxy `/api` → backend. |
| Styling | Almindelig CSS (CSS-variabler) i Angular-komponenterne | Intet UI-bibliotek – det holder koden enkel at læse. |
| Test | Backend: Nodes indbyggede test runner (`node --test`) + `supertest`. Frontend: Angular CLI's standard-testopsætning. | |
| Lint/format | ESLint + Prettier i begge projekter | |

**Fallback, hvis en computer har en ældre Node.js (20/22):** Skift `node:sqlite` ud med `better-sqlite3` og kør TypeScript med `tsx`. Byg ikke fallbacken på forhånd – skriv kun i README, hvad man gør.

**Netværk:** Backend lytter **kun på `127.0.0.1:3000`** (ikke `0.0.0.0`), så appen ikke er synlig på firmanetværket. Angular dev-server på `localhost:4200`.

---

## 4. Funktioner

### 4.1 Vaner
- Opret, redigér og slet vaner. Felter: **navn** (påkrævet, max 40 tegn), **emoji** (valgfri, vælg fra en lille liste), **frekvens**: hver dag *eller* bestemte ugedage (man–søn).
- Maks **8 aktive vaner**.
- Slet beder om bekræftelse og sletter også vanens afkrydsninger.

### 4.2 I dag (forsiden)
- Overskrift med dagens dato på dansk ("Onsdag 2. december").
- Liste over dagens planlagte vaner. Tryk = kryds af (lille animation). Tryk igen = fortryd.
- Øverst et **spil-panel**: niveau, XP-bar til næste niveau, nuværende streak 🔥, fryse-dage ❄️ og dagens fremskridt ("3 af 4").
- Når alle dagens vaner er gjort: kort fejring ("Alle dagens vaner er klaret! +15 XP").
- Tom tilstand: "Du har ingen vaner endnu" + knap "Opret din første vane".

### 4.3 Rejsen
- En simpel **sti med 66 etaper** (66 dage er det gennemsnitlige antal dage, før en vane bliver automatisk – Lally m.fl. 2009).
- Tegnes med **SVG** (en bugtet sti med prikker). Nåede etaper er farvede, den aktuelle etape har en lille figur (emoji 🦊), resten er grå.
- Under stien: "Etape 12 af 66" og næste milepæl (fx "Halvvejs om 21 dage").
- Ingen historie-tekster, ingen AI – kun stien.

### 4.4 Statistik
- **Kalender-heatmap** for de sidste 8 uger (farve efter andel af planlagte vaner gennemført).
- Tal: bedste streak, total XP, antal afkrydsninger i alt, mest gennemførte vane.
- **Badges** (gitter): optjente i farver, ikke-optjente grå med forklaring på, hvordan man får dem.

### 4.5 Indstillinger
- **Beta-features** med en kontakt pr. feature (afsnit 6). Slået fra som standard.
- **Indlæs demo-data** (afsnit 8) – til kurset.
- **Nulstil alt** – sletter alle data efter bekræftelse ("skriv NULSTIL").
- **Eksportér data** som JSON-fil.

### 4.6 Navigation
Topbar med: **I dag · Rejsen · Statistik · Indstillinger** (+ **Kalorier**, når betafeaturen er slået til). På smal skærm: samme punkter som en bundbar.

---

## 5. Regelmotoren (spillets regler)

Al spillogik ligger i **én fil med rene funktioner**: `Backend/src/game/engine.ts`. Ingen database-kald, ingen datoer fra systemuret inde i funktionerne (dato sendes ind som parameter) → let at teste og let at forklare på kurset.

Startværdier i `Backend/src/game/config.ts`:

| Regel | Værdi |
|---|---|
| XP pr. afkrydsning | 10 |
| Bonus når alle dagens vaner er gjort | +15 |
| Niveau-kurve | fra niveau *n* til *n+1* kræver `50 × n` XP |
| Streak | antal dage i træk med mindst én afkrydsning |
| Fryse-dage | optjen 1 pr. 7 dages streak, maks 2 på lager; bruges automatisk på en dag uden afkrydsning, så streaken ikke brydes |
| Comeback-bonus | første afkrydsning efter en brudt streak giver dobbelt XP |
| Etaper | +1 etape pr. dag med mindst én afkrydsning, maks 66 |
| Afkrydsning bagud | kun i dag og i går |

**Badges (8 stk.):** Første skridt (første afkrydsning) · En hel uge (7 dages streak) · To uger (14) · Perfekt dag (alle vaner én dag) · Comeback (comeback-bonus brugt) · Halvvejs (etape 33) · Rejsen er slut (etape 66) · Samler (5 forskellige vaner gennemført mindst én gang).

**Spiltilstanden gemmes ikke** – den beregnes altid ud fra afkrydsningerne: `computeGameState(habits, checkins, today) → GameState`. Det gør "fortryd" og "nulstil" trivielle og forhindrer, at tallene kommer ud af trit.

---

## 6. Beta-feature: Kalorietæller

Slås til under **Indstillinger → Beta-features → Kalorietæller**. Inspireret af Mundfuld, men **uden AI og uden fødevaredatabase**.

- Ny side **Kalorier** med dato-navigation (forrige/næste dag).
- Fire måltider: **Morgenmad, Frokost, Aftensmad, Mellemmåltider**.
- Tilføj en vare **manuelt**: navn (påkrævet), kcal (påkrævet, heltal 0–5000), protein i gram (valgfri).
- **Mine varer:** Varer, man har tilføjet før, kan vælges fra en liste (søg på navn), så man ikke skal skrive tallene igen.
- Dagens total øverst + valgfrit dagligt kaloriemål (sættes på siden). Over målet vises neutralt ("120 kcal over målet") – aldrig rødt.
- Redigér og slet indgange.
- **Ingen forudindlæste næringsværdier** – appen opfinder aldrig tal; brugeren skriver dem selv.
- Slås featuren fra, skjules siden, men data bevares.
- Lille tekst nederst: "Kalorietælleren er ikke medicinsk rådgivning."

---

## 7. Datamodel (SQLite)

Tabellerne oprettes af `Backend/src/db/schema.sql` ved opstart (`CREATE TABLE IF NOT EXISTS`). Datoer gemmes som tekst `YYYY-MM-DD` (brugerens lokale dato).

```sql
habits        (id INTEGER PK, name TEXT NOT NULL, emoji TEXT,
               weekdays TEXT NOT NULL,          -- fx '1234567' = alle dage, '135' = man/ons/fre
               created_at TEXT NOT NULL, archived_at TEXT)
checkins      (id INTEGER PK, habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
               date TEXT NOT NULL, created_at TEXT NOT NULL,
               UNIQUE(habit_id, date))
settings      (key TEXT PK, value TEXT NOT NULL) -- fx 'beta.calories' = 'true', 'calories.goal' = '2000'
food_items    (id INTEGER PK, name TEXT NOT NULL UNIQUE, kcal INTEGER NOT NULL, protein_g REAL)
food_entries  (id INTEGER PK, date TEXT NOT NULL, meal TEXT NOT NULL
                 CHECK (meal IN ('breakfast','lunch','dinner','snack')),
               name TEXT NOT NULL, kcal INTEGER NOT NULL, protein_g REAL, created_at TEXT NOT NULL)
```
Slå `PRAGMA foreign_keys = ON` til ved opstart.

---

## 8. Demo-data

`npm run seed` i `Backend/` (og knappen i Indstillinger) erstatter alle data med:
- 4 vaner: "Drik et glas vand" 💧 (hver dag), "Gå en tur" 🚶 (hver dag), "Læs 10 sider" 📖 (man–fre), "Ryd skrivebordet" 🧹 (fre).
- 21 dages afkrydsninger med et realistisk mønster (de fleste dage, et par huller, én brudt streak med comeback), så alle skærme har noget at vise.
- Ingen kaloridata (betafeaturen starter tom).

Demo-data genereres af kode ud fra "i dag", så den altid ser frisk ud.

---

## 9. API (Express, alle ruter under `/api`)

| Metode | Rute | Formål |
|---|---|---|
| GET | `/api/health` | `{ ok: true }` |
| GET | `/api/habits` | alle aktive vaner |
| POST | `/api/habits` | opret |
| PUT | `/api/habits/:id` | redigér |
| DELETE | `/api/habits/:id` | slet (inkl. afkrydsninger) |
| GET | `/api/today?date=YYYY-MM-DD` | dagens vaner med afkrydset-status + spiltilstand |
| POST | `/api/checkins` | `{ habitId, date }` → opdateret spiltilstand + evt. nye badges |
| DELETE | `/api/checkins?habitId=&date=` | fortryd |
| GET | `/api/game?date=` | spiltilstand (XP, niveau, streak, fryse-dage, etape, badges) |
| GET | `/api/stats?date=` | heatmap-data og nøgletal |
| GET/PUT | `/api/settings` | indstillinger inkl. beta-features |
| POST | `/api/admin/seed` | indlæs demo-data |
| POST | `/api/admin/reset` | nulstil alt (kræver `{ "confirm": "NULSTIL" }`) |
| GET | `/api/export` | alle data som JSON-download |
| GET/POST | `/api/calories/items` | mine varer (søg med `?q=`) |
| GET | `/api/calories/entries?date=` | dagens indgange + total |
| POST/PUT/DELETE | `/api/calories/entries[/:id]` | tilføj/ret/slet indgang |

- Kalorie-ruterne svarer `404` med `{ error: { code: 'FEATURE_DISABLED' } }`, når betafeaturen er slået fra.
- Validér alle inputs (hjemmelavede små valideringsfunktioner eller Zod – vælg én og brug den overalt).
- Fejlformat: `{ error: { code: 'VALIDATION_ERROR', message: 'Navnet må højst være 40 tegn.' } }` – beskeder på dansk.
- Brug altid prepared statements (aldrig strengsammensætning af SQL).

---

## 10. Design

- Rolig, venlig stil: lys baggrund, hvide kort, én accentfarve (grøn), afrundede hjørner, systemfont.
- Store trykflader (min. 44 px), tydelig fokus-markering, god kontrast (WCAG AA).
- Alle tekster på **dansk**. Datoer og tal i dansk format.
- Animationer kun små (afkrydsning, XP-bar, fejring) og respektér `prefers-reduced-motion`.
- Responsivt: fungerer fra 360 px til desktop.

---

## 11. Byggetrin

Hvert trin: koden kører, og testene er grønne.

| Trin | Indhold | Færdig når |
|---|---|---|
| 1 | Skelet: `Backend` (Express, `/api/health`, SQLite-fil oprettes), `Frontend` (Angular CLI, proxy), README med startvejledning, `.gitignore` | `npm start` i begge mapper virker; frontenden viser "Backend svarer ✓" |
| 2 | Regelmotoren (`engine.ts` + `config.ts`) med unit tests for alle regler i afsnit 5 | Alle regler testet, inkl. fryse-dage, comeback og fortryd |
| 3 | Vaner (CRUD) i API + frontend | Kan oprette, redigere og slette vaner |
| 4 | I dag: afkrydsning, spil-panel, fejring | Kerne-loopet virker |
| 5 | Rejsen (SVG-sti) + Statistik (heatmap, badges) | Begge sider viser korrekte data |
| 6 | Indstillinger: demo-data, nulstil, eksport | `npm run seed` og knapperne virker |
| 7 | Beta: Kalorietæller | Kan slås til/fra; data bevares |
| 8 | Polish: tomme tilstande, fejlbeskeder, smal skærm, tilgængelighed, `.vscode`- og `.github`-filer | Hele appen gennemklikket uden fejl |

---

## 12. Regler for koden (også til `AGENTS.md`)

- **Enkelt frem for smart.** Det er et kursusprojekt: kode skal kunne læses af folk, der ikke kender det.
- Små filer, én ting pr. fil. Backend-struktur: `src/routes/`, `src/db/`, `src/game/`, `src/validation/`, `src/server.ts`.
- Frontend-struktur: `src/app/pages/` (én mappe pr. side), `src/app/components/`, `src/app/services/` (én service pr. API-område).
- TypeScript `strict` i begge projekter. Ingen `any`.
- Kode og variabelnavne på **engelsk**; UI-tekster og fejlbeskeder til brugeren på **dansk**.
- Ingen nye npm-pakker uden god grund – skriv hvorfor til den, der gennemgår ændringen.
- Tests sammen med koden. Regelmotoren skal have fuld dækning.
- **Ingen AI-kald, ingen eksterne API'er, ingen netværkskald ud af computeren.**
- Ingen hemmeligheder (der er ingen at have).

---

## 13. Sådan startes appen (skal stå i README)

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

---

## Bilag: Ideer til kursusøvelser (bygges IKKE)

Opgaver, deltagerne kan løse med GitHub Copilot under kurset:
1. Tilføj et nyt badge ("Morgenmenneske": 5 afkrydsninger før kl. 9) – kræver ændring i regelmotoren + test.
2. Tilføj mørk tilstand med CSS-variabler.
3. Skriv tests for en API-rute, der mangler test.
4. Tilføj "Ugens mål" til kalorietælleren.
5. Brug Copilot Chat til at forklare `computeGameState` og skrive dokumentation til den.
