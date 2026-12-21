# Pipap — nástroje srdcem i kódem ❤️💻

Rozcestník tvorby Pipap: hry, aplikace, nástroje, návody a všech 24 vlastních příspěvků z Facebook stránky.

▶️ **Otevřít:** https://314pap.github.io/pipap-tvorba/

## Obsah

Karty jsou rozdělené do záložek Hry, Aplikace, Nástroje, Návody a taháky, Srdcem a Ostatní. Vyhledávání prohledává všechny záložky a ignoruje diakritiku i velikost písmen. U her a aplikací jsou odkazy na veřejný zdrojový kód a tlačítko pro zkopírování jeho adresy; soukromý zdrojový kód není vystaven.

## Firebase lajky

Sdílené lajky ukládá Cloud Firestore projektu `tvorba-rozcestnik`. Web používá Firebase Anonymous Authentication; každý návštěvník může dát jednu reakci na položku a později ji odebrat. Firestore pravidla v `firestore.rules` dovolují veřejné načítání počtu, ale zápis pouze přihlášenému anonymnímu uživateli do vlastního dokumentu. Počítadlo si nelze klientem navýšit.

Projekt zůstává na Firebase Spark (bezplatném) tarifu. Nebyl povolen přechod na Blaze, placené plánované zálohy ani automatické mazání anonymních účtů. Bezplatné limity se neúčtují navíc; po jejich vyčerpání mohou Firebase požadavky dočasně přestat fungovat. Kód obsahuje pouze veřejnou konfiguraci webové aplikace, nikdy service-account klíč.

Pravidla lze po změně nasadit příkazem:

```sh
npx firebase-tools deploy --only firestore:rules --project tvorba-rozcestnik
```

## Nasazení webu

GitHub Pages nasazuje větev `main` z kořene repozitáře; každý push do `main` publikuje aktualizovanou stránku. Pro statickou zálohu je repozitář propojen také s Vercel projektem `pipap-tvorba` a produkční větví `main`. Soubor `.nojekyll` zajišťuje servírování statického webu bez zpracování Jekyllem.

## Odkazy

- [Hry](https://314pap.github.io/vanocni-preziti/)
- [Aplikace Slunce v duši](https://314pap.github.io/slunce-v-dusi/)
- [Facebook Pipap](https://www.facebook.com/pipap.tvorba)
- [Podpořit Pipap kafem](https://buymeacoffee.com/pipap)

Pipap  
Slunce v duši ☀️
