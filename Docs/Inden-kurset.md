# Inden kurset – mail til deltagerne

Kopiér teksten under stregen ind i en mail, og send den nogle dage før kurset sammen med kursusmappen.

---

**Emne:** Github Copilot – Brug af skills – Del 1: gør din computer klar (15 min.)

Hej

Vi har 1,5 time sammen og skal bruge dem på Copilot – ikke på installation. Gør derfor dette inden kurset. Det tager ca. 15 minutter – plus eventuel ventetid på IT.

1. **Installér Node.js 24 eller nyere.** Åbn en terminal, og tjek med `node -v`. Den skal vise `v24` eller højere. Må du ikke selv installere programmer, så bestil Node hos IT i god tid – det kan tage nogle dage.
2. **Opdatér VS Code** til nyeste version: *Help → Check for Updates*. Kurset bruger nye funktioner i Copilot Chat.
3. **Tjek, at Copilot virker i VS Code.** Du skal være logget ind, og Copilot Chat skal svare, når du skriver til den. Tjek også, at du kan vælge **Assisted permissions** i vælgeren nederst i chat-feltet. Er den grå eller væk, så skriv til mig.
4. **Pak kursusmappen ud**, og åbn den i VS Code med *File → Open Folder…*. Vælg selve mappen – den, hvor `AGENTS.md` ligger – ikke en mappe over den. Sig ja til de anbefalede udvidelser.
5. **Installér appen.** Åbn en terminal i VS Code, og kør:

   ```powershell
   cd Backend
   npm.cmd install
   npm.cmd run seed
   cd ..\Frontend
   npm.cmd install
   ```

   Vi skriver `npm.cmd` i stedet for `npm`, fordi PowerShell på mange computere ikke må køre `npm`. `npm.cmd` gør det samme.
6. **Start appen:** tryk <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>, skriv *Tasks: Run Task*, og vælg **Start alt**. Åbn http://localhost:4200 i browseren. Du skal se Vanerejsen med en ræv.
7. **Tjek skills:** skriv `/dst-` i Copilot Chat. Der skal dukke fem skills op, fx `/dst-start-task`.

Går noget galt – især en netværksfejl under `npm install` – så skriv til mig inden kurset, så løser vi det i ro og mag.

Vi ses!
