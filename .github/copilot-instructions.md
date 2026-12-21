# Instrukce pro GitHub Copilot (pipap-tvorba)

Při práci v tomto repozitáři se řiď těmito pravidly:

- **Struktura a nasazení:** Web běží bez build kroku (GitHub Pages v `legacy` režimu servíruje přímo kořen `/` z větve `main` a Vercel nasazuje stejný obsah). Neměň projekt na povinný bundler bez výslovného souhlasu uživatele.
- **Vizuální identita (logo π):**
  - Pozadí `#030307`, neprůhledné povrchy `#0a0a14` / `linear-gradient(155deg, #0d0d1a 0%, #07070f 100%)`.
  - 5 hlavních barev: pink `#ff1f6e`, orange `#ff6b1a`, yellow `#ffe600`, green `#00e855`, cyan `#00a8ff`.
  - Fonty: `Chakra Petch` (nadpisy), `Space Grotesk` (text), `JetBrains Mono` (metadata a kód).
- **WebGL pozadí (`assets/circuit-trails.js`):**
  - Plátno `.circuit-trails` musí mít vždy `z-index: 0` a `pointer-events: none`.
  - `.site-shell` má `z-index: 2`.
  - Karty (`.story`, `.project-row`, `.archive summary`, `.empty-state`) musí zůstat neprůhledné s `isolation: isolate`, aby klikací pulz **nikdy neprosvítal přes karty**.
  - Respektuj `prefers-reduced-motion: reduce` a `devicePixelRatio <= 2`.
- **Po každé úpravě:**
  - Zvyš `CACHE_NAME` v `sw.js` (kvůli aktualizaci PWA).
  - Přidej krátký řádek do `CHANGELOG.md`.
  - Ověř syntaxi upravených JS souborů přes `node --check`.
  - Zachovej stávající funkce katalogu, vyhledávání, PWA, Firebase i workflow pro Muse (`MUSE-PRISPEVKY.md`).
