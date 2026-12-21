# Pipap — nástroje srdcem i kódem

Přehledný rozcestník Pipap: úvodní stránka obsahuje kompaktní feed vybraných příspěvků z Facebooku. Hry, aplikace, nástroje a návody mají vlastní sekce.

▶️ **Otevřít:** https://314pap.github.io/pipap-tvorba/

## Obsah

- `index.html` zobrazuje novinky, vyhledávání a filtry; starší příspěvky lze rozbalit.
- `sekce.html?category=games|apps|tools|guides` zobrazuje samostatný katalog.
- `navod.html?id=...` odděluje postup od kopírovatelného kódu.
- `assets/catalog.js` obsahuje položky a odkazy, `assets/guides.js` návody a `assets/snippets/` zdrojové soubory.
- Pro přípravu nových karet s Meta Muse použij [MUSE-PRISPEVKY.md](MUSE-PRISPEVKY.md).
- [CHANGELOG.md](CHANGELOG.md) stručně shrnuje poslední změny.
- Katalog zkontroluješ v Node.js 22+ příkazem `node tools/check-catalog.mjs`; seznam kategorií a ID zobrazí `node tools/check-catalog.mjs --list`.

Hry a aplikace se otevírají přímo z karty. Další odkazy, zdrojové příspěvky i lajky jsou vidět rovnou; počty lajků se načítají, až když se karta přiblíží k obrazovce. Náhledy Facebookových příspěvků jsou uložené lokálně v `assets/news/`. Soukromý zdrojový kód není vystaven.

Seznamy používají animaci při načtení z připnuté knihovny Motion přes jsDelivr. Na zařízeních s myší odhaluje pohyb dočasné větvené obvodové stopy s proudící energií; kliknutím se přes celou obrazovku postupně vykreslí síť obvodů a rozsvítí několik čipů, potom se stáhne. Vykreslení používá SVG a stávající Motion, bez další knihovny. Při nastavení `prefers-reduced-motion` se obvodová animace vypne.

Web lze nainstalovat jako PWA z adresního řádku nebo nabídky prohlížeče. Service worker používá síť přednostně a uloženou statickou kopii jako offline zálohu. Pokud čeká nová verze service workeru, zobrazí se v hlavičce tlačítko aktualizace; jeho spuštění verzi aktivuje a obnoví stránku. Při změně cache aplikace zvyš `CACHE_NAME` v `sw.js`, aby prohlížeče poznaly novou verzi. PWA ikony v `assets/icons/` vycházejí z původního loga `logo.jpg`.

## Firebase lajky

Sdílené lajky ukládá Cloud Firestore projektu `tvorba-rozcestnik`. Firebase se načítá až ve chvíli, kdy se karta s lajkem přiblíží k obrazovce; web používá anonymní přihlášení a každý návštěvník může dát jednu reakci na položku a později ji odebrat. Firestore pravidla v `firestore.rules` dovolují veřejné načítání počtu, ale zápis pouze přihlášenému anonymnímu uživateli do vlastního dokumentu. Počítadlo si nelze klientem navýšit.

Projekt zůstává na Firebase Spark (bezplatném) tarifu. Nebyl povolen přechod na Blaze, placené plánované zálohy ani automatické mazání anonymních účtů. Bezplatné limity se neúčtují navíc; po jejich vyčerpání mohou Firebase požadavky dočasně přestat fungovat. Kód obsahuje pouze veřejnou konfiguraci webové aplikace, nikdy service-account klíč.

Pravidla lze po změně nasadit příkazem:

```sh
npx firebase-tools deploy --only firestore:rules --project tvorba-rozcestnik
```

## Nasazení webu

GitHub Pages nasazuje větev `main` z kořene repozitáře; každý push do `main` publikuje aktualizovanou stránku. Pro statickou zálohu je repozitář propojen také s Vercel projektem `pipap-tvorba` a produkční větví `main`. Soubor `.nojekyll` zajišťuje servírování statického webu bez zpracování Jekyllem.

## Odkazy

- [Sekce her](https://314pap.github.io/pipap-tvorba/sekce.html?category=games)
- [Sekce aplikací](https://314pap.github.io/pipap-tvorba/sekce.html?category=apps)
- [Sekce návodů](https://314pap.github.io/pipap-tvorba/sekce.html?category=guides)
- [Facebook Pipap](https://www.facebook.com/pipap.tvorba)
- [Podpořit Pipap kafem](https://buymeacoffee.com/pipap)

Pipap  
Slunce v duši ☀️
