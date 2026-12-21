# Pipap — Kontext projektu pro AI agenty (Antigravity, Copilot, apod.)

Tento soubor slouží jako rychlé předání kontextu v novém vlákně, aby uživatel nemusel vše znovu vysvětlovat.

## Kde se pracuje
- **Jediný správný lokální repozitář:** `/Users/pipap/projects/pipap-tvorba-live`
- **GitHub repozitář:** `314PAP/pipap-tvorba` (výchozí větev `main`)
- **Nasazení:**
  - **GitHub Pages:** režim `legacy`, servíruje přímo kořen `/` z větve `main` → https://314pap.github.io/pipap-tvorba/
  - **Vercel:** automaticky nasazuje větev `main` → projekt `pipap/pipap-tvorba`
- **Pozor:** starší složka `/Users/pipap/projects/pipap-tvorba` (bez `-live`) nemá `.git` a pochází ze starého zipu. Do ní necommitovat ani ji nepushovat.

## Technická architektura (bez build kroku)
- Čistý statický HTML/CSS/ES module web (`index.html`, `sekce.html`, `navod.html`).
- **Nepřidávat povinný Vite/webpack build do kořene**, dokud se nezmění nastavení GitHub Pages (jinak přestane fungovat `legacy` nasazení z `/`).
- Klíčové soubory:
  - `assets/circuit-trails.js` — WebGL energetický PCB obvod (Three.js GLSL shader + GSAP plynulý pohyb kurzoru, načítané přes `esm.sh` ES moduly).
  - `assets/site.css` — vizuální systém sjednocený s neonovým tetromino logem π.
  - `assets/app.js`, `assets/catalog.js`, `assets/guides.js`, `assets/pwa.js`, `assets/motion.js` — aplikační logika, katalog, návody, PWA.
  - `sw.js` — Service Worker (`CACHE_NAME`, při každé úpravě CSS/JS/HTML **zvyš verzi cache**, např. `pipap-app-v10` → `pipap-app-v11`).
  - `CHANGELOG.md` — průběžně udržovaný seznam změn.
  - `MUSE-PRISPEVKY.md`, `NAVRHY-PRO-COPILOTA-OD-MUSE.md` — workflow pro přidávání příspěvků.
  - `firebase.json`, `firestore.rules`, `.firebaserc` — Firebase/Firestore pravidla (např. lajky).

## Design systém (logo π)
- **Pozadí:** hluboká obsidian černá `#030307` (`--background`).
- **5 přesných neonových barev z tetromino loga π:**
  - Pink / Magenta: `#ff1f6e` (`--logo-pink`)
  - Orange: `#ff6b1a` (`--logo-orange`)
  - Yellow: `#ffe600` (`--logo-yellow`)
  - Green: `#00e855` (`--logo-green`)
  - Cyan / Blue: `#00a8ff` (`--logo-blue`)
- **Typografie:** `Chakra Petch` (nadpisy/brand), `Space Grotesk` (text), `JetBrains Mono` (kód/metadata).

## Neporušitelná pravidla pro obvod na pozadí a karty
1. `<canvas id="circuit-bg" class="circuit-trails">` musí zůstat striktně na **`z-index: 0`** (`position: fixed; inset: 0; pointer-events: none;`).
2. Obsah `.site-shell` musí mít **`z-index: 2`**.
3. Karty (`.story`, `.project-row`, `.archive summary`, `.empty-state`, `.notice`) musí mít **neprůhledné tmavé pozadí** (`--card-bg` / `--surface`) a `isolation: isolate`, aby klikací shockwave pulz ani odkrývaný obvod **nikdy neprosvítaly přes karty**.
4. Vždy respektovat `prefers-reduced-motion: reduce` a držet `devicePixelRatio` omezený max na `2`.

## Workflow při každé změně
1. Před úpravami udělej `git status` a `git pull origin main`.
2. Po úpravách CSS/JS/HTML zvedni `CACHE_NAME` v `sw.js`.
3. Přidej krátký záznam do `CHANGELOG.md`.
4. Zkontroluj syntaxi (`node --check assets/circuit-trails.js`, případně další upravené JS soubory).
5. Commitni a pushni do `origin main` (nasadí se tím automaticky GitHub Pages i Vercel).
