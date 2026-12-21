# Přidávání příspěvků přes Meta Muse

Tento návod připraví Muse na práci s rozcestníkem Pipap. Jeho úkolem je připravit jednu přesnou kartu z dodaného příspěvku, ne publikovat obsah na Facebooku.

## Nejdřív si přečti

- `SEZNAM-PRISPEVKU-PRO-COPILOTA.md` obsahuje historický seznam a zdrojové odkazy.
- Aktuální katalog je `assets/catalog.js`; na webu zobrazujeme jen ověřené a nasazené věci.
- `assets/guides.js` a `assets/snippets/` použij jen tehdy, když příspěvek skutečně obsahuje návod a zdrojový kód.

## Co dodat Muse

Zkopíruj odkaz na příspěvek a doplň, co Muse nemůže bezpečně poznat:

```text
Odkaz na příspěvek:
Datum zveřejnění (YYYY-MM-DD):
Kategorie (games, apps, tools, guides, heart):
Krátký popis vlastními slovy:
Odkaz na funkční hru/aplikaci, pokud už je nasazená:
Odkaz na veřejný zdrojový kód nebo stažení:
Název schváleného obrázku v assets/news/:
```

Obrázek ukládej lokálně do `assets/news/` a používej stabilní čtvercový náhled z příspěvku. Nevkládej do katalogu dočasnou adresu obrázku z Facebooku. Pokud obrázek nemáš, položku `image` vynech.

## Hotový pokyn pro Muse

```text
Přečti MUSE-PRISPEVKY.md a podle dodaného příspěvku připrav jediný JavaScriptový objekt pro assets/catalog.js. Zachovej existující styl a vrať jen vyplněný objekt plus případné chybějící údaje. Nevymýšlej datum, popis, URL, obrázek ani stav nasazení; při nejasnosti se zeptej. Nesahej na jiné karty, Firebase, CSS ani konfiguraci nasazení. Nic nepublikuj na Facebooku a nic nepushuj.
```

## Karta v katalogu

Přidej jeden objekt do pole `items` v `assets/catalog.js`. Karty se řadí automaticky podle data. Používej jedinečné malé ID s pomlčkami a jednu z kategorií `games`, `apps`, `tools`, `guides`, `heart`.

```js
{
  id: "kratke-jedinecne-id",
  category: "apps",
  date: "YYYY-MM-DD",
  title: "Název příspěvku",
  description: "Jedna stručná česká věta podle skutečného příspěvku.",
  post: "https://www.facebook.com/...",
  image: "assets/news/fb-kratke-jedinecne-id.jpg",
  likeId: "kratke-jedinecne-id"
}
```

Vyplň jen pole, která mají ověřený obsah:

- `postSource: "profil"` použij pouze pro příspěvek z osobního profilu.
- `appUrl` a `primaryLabel` přidej až po ověření, že aplikace nebo hra funguje veřejně.
- `links` má tvar `[["Popisek odkazu", "https://..."]]`; nepřidávej neověřené ani rozpracované stránky.
- `guideId` použij pouze tehdy, když odpovídající návod existuje v `assets/guides.js`. Nové zdrojové soubory ulož do `assets/snippets/`.
- `likeId` dej shodné s `id`, pokud má karta mít lajky.
- `privateCode: true` použij, když zdrojový kód není veřejný; neveřejný kód do repozitáře nekopíruj.

**Pipap.cz zatím nepřidávej.** Stránky nejsou nasazené; záznam o nich v historickém seznamu se na webu nezobrazuje. Čekej na výslovné potvrzení, že jsou veřejně dostupné.

## Kontrola před předáním

1. Zkontroluj, že ID je jedinečné a kategorie patří do povoleného seznamu.
2. Ověř každý odkaz a existenci lokálního obrázku i souborů návodu.
3. Uprav počet příspěvků v `README.md`, pokud se změnil.
4. Spusť `git diff --check` a zkontroluj změny v prohlížeči na mobilu i počítači.
5. Předej změny majiteli ke kontrole. Muse nesmí příspěvek sama publikovat ani pushnout.
