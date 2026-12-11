# Opgaver – Github Copilot – Brug af skills – Del 1

Fire små features til Vanerejsen. Løs dem med hele arbejdsgangen, så du ser, hvad hver skill bidrager med. Regn med 30–45 minutter til den første opgave – de fleste når én, måske to. Start med opgave 1 eller 2.

## Sådan gør du

Åbn filen som preview med <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd> – så er den lettere at læse.

1. **Ny chat:** Klik på **+** øverst i chatten. Skriv `/dst-start-task`, og indsæt opgaveteksten – teksten i den grå boks under opgaven (i editoren er det kodeblokken). Svar på spørgsmålene fra `/dst-grill-me`, indtil planen er gemt som en spec. Er du enig i et forslag, så skriv bare *ja*.
2. **Ny chat:** Klik på **+** igen. Skriv `/dst-implement` med den sti til specen, som chatten gav dig, fx `/dst-implement .scratch/week-numbers/spec.md`. Godkend testene, når de bliver vist, og klik så **Keep** ved testfilerne i chatten. Ændrer Copilot senere i en af dem, dukker filen op igen i listen over ændringer – så kan du se det.
3. **Dig:** Gennemgå ændringerne. Klik på en ændret fil i chatten for at se, hvad der er ændret, og vælg **Keep** eller **Undo**.

Der er ingen git på kurset: ændringerne sker direkte i mappen.

Kopiér kun opgaveteksten. Boksen **Læg mærke til** er til dig – åbn den først, når du er færdig, og kopiér den ikke med ind i chatten.

---

## Opgave 1 – Ugenumre i heatmappet · Let

```text
Vis ugenumre i heatmappet på Statistik, så jeg kan se, hvilken uge en dag hører til.
```

<details>
<summary><strong>Læg mærke til</strong> – læs først, når du er færdig</summary>

Opgaven er bare et ønske, uden acceptkriterier. Se, hvordan `/dst-start-task` gør den til konkrete `AC1`, `AC2` …, som du skal godkende. `/dst-grill-me` bør spørge om ting, du nok ikke havde tænkt over: Bruger vi danske ugenumre (ISO 8601)? Hvad sker der omkring nytår, hvor 1. januar kan ligge i uge 53? Testene fra `/dst-to-tests` bør dække netop de dage.

</details>

---

## Opgave 2 – Vis, hvad der bliver slettet · Let

```text
Titel: Vis antal afkrydsninger ved sletning af en vane

Som bruger vil jeg se, hvor mange afkrydsninger der forsvinder, når jeg sletter en vane, så jeg ikke sletter mine data ved et uheld.

AC1: Bekræftelsen ved sletning af en vane viser antallet af afkrydsninger, der bliver slettet med, fx: Slet "Gå en tur"? 18 afkrydsninger bliver også slettet.
AC2: Har vanen præcis 1 afkrydsning, står der "1 afkrydsning" (ental).
AC3: Har vanen ingen afkrydsninger, står der: Slet "Gå en tur"? Vanen har ingen afkrydsninger endnu.
AC4: Annullerer brugeren, bliver intet slettet.
```

<details>
<summary><strong>Læg mærke til</strong> – læs først, når du er færdig</summary>

`/dst-grill-me` spørger, hvor tallet skal komme fra: et nyt felt i API'et, eller tælles det i frontenden? Det er et valg, du skal træffe – ikke Copilot. Testene skrives ud fra acceptkriterierne af en subagent, der ikke har set koden, og fanger derfor ental/flertal i AC2, som er let at glemme.

</details>

---

## Opgave 3 – Ny personlig rekord · Mellem

```text
Titel: Vis ny personlig rekord på I dag

Som bruger vil jeg få at vide, når min streak er den længste nogensinde, så jeg får lyst til at holde den.

AC1: Når den nuværende streak er mindst 3 dage og længere end alle tidligere streaks, viser spil-panelet på I dag "Ny rekord! 🏆".
AC2: Er den nuværende streak lige så lang som en tidligere streak, vises intet – det er en tangering, ikke en rekord.
AC3: Er den nuværende streak under 3 dage, vises intet.
AC4: Rekorden beregnes ud fra afkrydsningerne som resten af spiltilstanden – intet gemmes.
```

<details>
<summary><strong>Læg mærke til</strong> – læs først, når du er færdig</summary>

Spiltilstanden har allerede `bestStreak`, så det ligner en opgave på én linje. Men `bestStreak` tæller den nuværende streak med – så "nuværende = bedste" er sandt hver gang, også ved en tangering. `/dst-grill-me` bør finde det, når den slår fakta op i koden, og testene for AC2 fanger det, hvis ingen opdagede det.

</details>

---

## Opgave 4 – Badge: Morgenmenneske · Mellem

```text
Titel: Badge: Morgenmenneske

Som bruger, der helst klarer mine vaner tidligt, vil jeg have et badge for at krydse af om morgenen, så jeg bliver belønnet for den gode rytme.

Uden for scope: Indstilling af tidspunktet (kl. 9.00 er fast) og ændringer i demo-data.

AC1: Badget "Morgenmenneske" 🌅 gives, når brugeren har mindst 5 afkrydsninger, der er lavet før kl. 9.00 dansk tid. Det er tidspunktet, afkrydsningen blev lavet, der tæller – ikke datoen, den gælder for.
AC2: Afkrydsninger lavet kl. 9.00 eller senere tæller ikke.
AC3: Fortrydes en afkrydsning, tæller den ikke længere. Kommer brugeren under 5, mister brugeren badget igen.
AC4: På Statistik vises badget i badge-gitteret sammen med de andre. Er det ikke optjent, er det gråt med forklaringen "5 afkrydsninger før kl. 9".
AC5: Når en afkrydsning giver badget, vises "Nyt badge: Morgenmenneske" på I dag, som for de andre badges.
```

<details>
<summary><strong>Læg mærke til</strong> – læs først, når du er færdig</summary>

Tidspunktet for en afkrydsning gemmes i UTC, men "kl. 9.00" er dansk tid – og forskellen skifter med sommertid. Det er præcis den slags, `/dst-grill-me` skal finde, før der skrives kode. Opgaven rører både regelmotoren, API'et og frontenden, og eksisterende tests, der forventer "8 badges", skal opdateres sammen med de nye tests.

</details>
