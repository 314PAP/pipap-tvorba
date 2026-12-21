# Plán pro Copilota — navazující PCB obvody, konec bílých popisků a Matrix efekt

Tento plán shrnuje konkrétní úpravy pro repozitář `/Users/pipap/projects/pipap-tvorba-live` (`314PAP/pipap-tvorba`, větev `main`).
Před zahájením prací si přečti `AGENTS.md` a dodrž všechna neporušitelná pravidla (vrstvy `z-index`, neprůhledné karty s `isolation: isolate`, bez build kroku, `dpr <= 2`, `prefers-reduced-motion: reduce`).

## 1. Navazující PCB obvody na pozadí (`assets/circuit-trails.js`)

### Proč teď spoje nenavazují
Funkce `pcbLayer()` generuje každou buňku nezávisle podle jediného hashe `hash21(id)`. Sousední buňky proto nevědí o svých výstupech — například jedna buňka má dva paralelní vodiče v `y = ±0.18` a sousední buňka má výstup jen v `y = 0.0`, nebo jedna buňka vykreslí odbočku ke kraji a sousední tam nic nemá. Výsledkem jsou useknuté čáry na hranicích buněk.

### Co změnit
Nahradit nezávislé vzory ve funkci `pcbLayer(vec2 fragPx, float cellSize, float lineWidth)` **deterministickým napojením na sdílených hranách (edge-matching)**:

1. Zavést sdílený hash pro hranu mezi dvěma buňkami:
   - Pravá hrana buňky `id` musí vracet stejný výsledek jako levá hrana buňky `id + vec2(1.0, 0.0)`.
   - Horní hrana buňky `id` musí vracet stejný výsledek jako spodní hrana buňky `id + vec2(0.0, 1.0)`.
   - Příklad helperu:
     ```glsl
     float edgeBit(vec2 cell, vec2 dir, float threshold) {
       // Kanonická souřadnice hrany: E(cell) == W(cell + (1,0)), N(cell) == S(cell + (0,1))
       vec2 key = cell * 2.0 + dir;
       return step(threshold, hash21(key));
     }
     ```
     Volání uvnitř `pcbLayer`:
     ```glsl
     float connE = edgeBit(id, vec2( 1.0,  0.0), 0.42);
     float connW = edgeBit(id, vec2(-1.0,  0.0), 0.42);
     float connN = edgeBit(id, vec2( 0.0,  1.0), 0.42);
     float connS = edgeBit(id, vec2( 0.0, -1.0), 0.42);
     ```
     *(Ověř, že `id * 2.0 + vec2(1.0, 0.0)` == `(id + vec2(1.0, 0.0)) * 2.0 + vec2(-1.0, 0.0)` — ano, obě dávají `2*id + (1,0)`!)*
2. Vykreslovat pouze segmenty od středu (nebo přes 45° koleno) ke skutečně aktivním hranám (`±0.5, 0.0` a `0.0, ±0.5`):
   - Pokud je aktivních přesně 2 sousedních hran (L-roh), spojit je elegantním 45° zkosením (chamfer), např. `pA -> pA*0.36 -> pB*0.36 -> pB`.
   - Pokud jsou aktivní 2 protilehlé hrany, spojit je rovným vodičem přes střed.
   - Pokud jsou aktivní 3 nebo 4 hrany (T-křižovatka / křížení), spojit je do uzlu s malým `via` kroužkem nebo čtvercovým PCB padem uprostřed.
   - Pokud je aktivní pouze 1 hrana, ukončit ji zřetelným kruhovým `via` padem poblíž středu (žádný „useknutý“ konec u hrany buňky).
   - Pokud není aktivní žádná hrana (`connE+connW+connN+connS == 0.0`), nechat buňku čistou nebo vykreslit jen jemný osamocený pad.
3. Stejnou logiku použít pro hlavní vrstvu (`pcbMain`, `64.0`) i jemnou podvrstvu (`pcbSub`, `32.0`) — u `pcbSub` lze nastavit vyšší threshold (např. `0.58`), aby působila řidčeji a nepřebíjela hlavní spoje.
4. Výpočet `flow` navázat na souřadnici podél aktivního spoje tak, aby energetické pulzy opticky protékaly i přes hranice buněk.
5. **Odstranit bílé přesvícení v shaderu** (řádky cca 212–213):
   - Nahradit `mix(neonColor, vec3(1.0), 0.72)` a `mix(subColor, vec3(1.0), 0.55)` čistě neonovým jasem bez míchání s bílou (např. `neonColor * 1.65` nebo lehkým mixem směrem k cyan/green/yellow z `piPalette`).
6. Zachovat stávající rozvržení vrstev, `MAX_PULSES`, odkrývání kurzorem, idle scan pro mobily, omezení `dpr <= 2` a respektování `prefers-reduced-motion: reduce`.

### Kritérium hotovosti (bod 1)
- Na screenshotu (při kliku / shockwave pulzu i pod kurzorem) všechny vodiče přecházejí plynule z buňky do buňky bez useknutých konců a ne-lícujících paralelních dvojic.
- Energetické pulzy svítí neonovými barvami loga π, nikoli bíle.

---

## 2. Odstranit bílé popisky a odstíny bílé (`assets/site.css`)

### Nalezená bílá a skoro-bílá místa v `assets/site.css`
- `--ink: #f2f2fa;` (ř. 7) — hlavní barva textu a nadpisů.
- `--muted: #b8b8d2;` (ř. 8) — popisky, metadata, navigační odkazy, patička, sekundární tlačítka.
- `--line: rgba(255, 255, 255, 0.14);` (ř. 9) — linky a rámečky.
- `.brand img` → `border: 1.5px solid rgba(255, 255, 255, 0.22);` (ř. 203).
- `.story` a `.project-row` → `color-mix(..., rgba(255, 255, 255, 0.14))` (ř. 426 a 724).
- `.notice strong` → `color: #f6e96e;` (ř. 818) — příliš bledý odstín žluté.

### Co změnit
Nahradit všechny bílé a šedobílé proměnné čitelnými, čistě barevnými odstíny sladěnými s paletou loga π a tmavým obsidian pozadím (`#030307` / `#0a0a14`):

1. **Proměnné v `:root`:**
   - `--ink`: nahradit za jasný neonově chladný nebo matrix-mátový tón s vysokým kontrastem (např. `#6ef2ff` nebo `#63ffaa` — vyber jeden konzistentní základ a ověř kontrast proti `#0a0a14` ≥ 7:1).
   - `--muted`: nahradit za tlumenější barevný tón ze stejné rodiny (např. `#2eb5d6` nebo `#2ec97b`, kontrast ≥ 4.5:1 na `#0a0a14`).
   - `--line`: nahradit za `rgba(0, 168, 255, 0.24)` nebo `rgba(0, 232, 85, 0.24)`.
2. **Konkrétní deklarace:**
   - `.brand img`: `border: 1.5px solid rgba(0, 168, 255, 0.45);`
   - `.story` a `.project-row`:
     `border: 1.5px solid color-mix(in srgb, var(--row-accent, var(--blue)) 48%, rgba(0, 168, 255, 0.18));`
   - `.notice strong`: `color: var(--yellow);` (místo `#f6e96e`).
   - `.search-input::placeholder`: zkontrolovat, že `var(--muted)` působí dobře a není vybledlý.
3. Zachovat pravidlo, že `.story`, `.project-row`, `.archive summary`, `.empty-state` a `.notice` mají **neprůhledné tmavé pozadí** a `isolation: isolate`.

### Kritérium hotovosti (bod 2)
- Kontrolní příkaz:
  ```bash
  grep -rnE "#[fFeEdDcCbB][0-9a-fA-F]{5}|#fff|#eee|#ddd|rgba?\(255,\s*255,\s*255|white" assets/site.css
  ```
  nevrátí žádné bílé texty, rámečky ani odstíny šedobílé (zůstanou jen barevné hex kódy z palety jako `#ff1f6e`, `#ff6b1a`, `#ffe600` a CSS vlastnost `white-space`).

---

## 3. Matrix efekt pro záložky a tlačítka (`assets/site.css` + volitelně `assets/matrix-ui.js`)

Cílové prvky: `.site-nav a`, `.filter-button`, `.button`, `.primary-link`, `.secondary-link`, `.copy-button`, `.like-button`, `.archive summary`.

### A) CSS Matrix základ (`assets/site.css`) — povinné
1. **Typografie a tvar:**
   - Pro navigační záložky, filtry a tlačítka použít `font-family: var(--font-mono);`, `letter-spacing: 0.04em;` a mírně techničtější rámeček (např. `border-radius: 0.35rem;` nebo zkosený roh přes `clip-path`).
2. **Scanline + grid textura uvnitř tlačítek a záložek:**
   - Přidat `position: relative; overflow: hidden;` (a `isolation: isolate;`).
   - V `::before` vytvořit jemné vodorovné Matrix scanlines (`repeating-linear-gradient(180deg, rgba(0, 232, 85, 0.09) 0 1px, transparent 1px 3px)`), které jsou slabé v klidu a zvýrazní se na `:hover` / aktivním stavu (`[aria-current="page"]`, `[aria-pressed="true"]`).
3. **Animovaný „data sweep“ (průlet signálu):**
   - V `::after` přidat úzký šikmý nebo svislý neonový pruh (`linear-gradient(120deg, transparent 20%, rgba(0, 232, 85, 0.35) 50%, transparent 80%)`), který při `:hover` nebo `:focus-visible` plynule přejede přes tlačítko/záložku (animace `@keyframes matrix-sweep`).
4. **Aktivní stavy:**
   - `.site-nav a[aria-current="page"]`: zvýrazněné spodní neonové podtržení, jemná záře (`box-shadow: inset 0 -2px 0 var(--green), 0 0 14px -4px var(--green);`) a volitelný terminálový prefix (`content: "> "` nebo neonový pixelový bod).
   - `.filter-button[aria-pressed="true"]`: výrazný rámeček v barvě kategorie (nebo `--green` / `--yellow`), scanline pozadí a jemný `text-shadow`.
   - Zachovat dostatečnou výšku pro dotyk (`min-height: 2.75rem`) a viditelný `:focus-visible` rámeček (`outline: 3px solid var(--yellow);`).
5. **Respektování `prefers-reduced-motion: reduce`:**
   - V `@media (prefers-reduced-motion: reduce)` vypnout `@keyframes matrix-sweep` i přechody na pseudo-elementech.

### B) Volitelný JS „Matrix dešifrování“ textu (`assets/matrix-ui.js`)
- Pokud se přidá lehký skript `assets/matrix-ui.js` (napojený v `index.html`, `sekce.html`, `navod.html`):
  - Při `pointerenter` (jen pro jemnou myš — `window.matchMedia("(pointer: fine)")`) nebo `focus` krátce (220–300 ms) protočí znaky z abecedy `"01<>[]{}/\\#$π"` a pak přesně obnoví původní text.
  - Bezpečnostní pravidla:
    - Nespouštět při `prefers-reduced-motion: reduce`.
    - Použít jen na čistě textové prvky (nebo uložit původní text do `data-matrix-text` a nikdy nepřepisovat tlačítka s vnořenými `<svg>` / počitadly lajků jako `.like-button`, pokud by se tím poškodilo počitadlo).
    - Při rychlém opakovaném hoveru zrušit předchozí `requestAnimationFrame` / timer, aby text nezůstal rozbitý.
    - Přidat `./assets/matrix-ui.js` do `APP_SHELL` v `sw.js`!

### Kritérium hotovosti (bod 3)
- Záložky v hlavičce, filtry a tlačítka vizuálně zapadají do PCB pozadí a mají jasný Matrix/terminálový charakter (hover sweep, scanlines, mono písmo, neon glow).
- Čitelnost i klávesnicová navigace (`Tab` / `focus-visible`) fungují bez problémů.
- S `prefers-reduced-motion: reduce` se nic nebliká ani nesweepa.

---

## 4. Povinné dokončovací kroky (podle `AGENTS.md`)

1. Před úpravami: `git status && git pull origin main`.
2. Zvednout `CACHE_NAME` v `sw.js` (`pipap-app-v10` → `pipap-app-v11`; případně přidat nový JS modul do `APP_SHELL`).
3. Doplnit krátký záznam do `CHANGELOG.md` s datem.
4. Zkontrolovat syntaxi všech upravených/přidaných JS souborů:
   ```bash
   node --check assets/circuit-trails.js
   ```
   (a pokud vznikne `assets/matrix-ui.js`, tak i `node --check assets/matrix-ui.js`).
5. Zkontrolovat v prohlížeči desktop i mobilní šířku, otevřít archiv i návod a ověřit, že nic neprosvítá přes neprůhledné karty.
6. Commitnout a pushnout změny do `origin main` (automatické nasazení na GitHub Pages i Vercel).
