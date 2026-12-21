# Přidávání příspěvků přes Meta Muse

Tento návod připraví Muse na práci s rozcestníkem Pipap. Jeho úkolem je připravit jednu přesnou kartu z dodaného příspěvku, ne publikovat obsah na Facebooku.

## Nejdřív si přečti

- `SEZNAM-PRISPEVKU-PRO-COPILOTA.md` obsahuje historický seznam a zdrojové odkazy.
- Aktuální katalog je `assets/catalog.js`; na webu zobrazujeme jen ověřené a nasazené věci.
- `assets/guides.js` a `assets/snippets/` použij jen tehdy, když příspěvek skutečně obsahuje návod a zdrojový kód.
- `CHANGELOG.md` shrnuje nedávné změny; přečti ho před přípravou další karty, aby navazovala na aktuální stav.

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
Přečti celý text dodaného Facebook příspěvku a MUSE-PRISPEVKY.md. Připrav jediný JavaScriptový objekt pro assets/catalog.js podle šablony níže, zachovej styl existujících karet a vrať objekt plus stručný seznam údajů, které chybí nebo je třeba ověřit. Nevymýšlej datum, popis, URL, obrázek ani stav nasazení; neznámé datum vynech místo prázdného řetězce. Zkontroluj jedinečnost ID příkazem `node tools/check-catalog.mjs --list`. Nesahej na jiné karty, Firebase, CSS ani konfiguraci nasazení. Nic nepublikuj na Facebooku a nic nepushuj.
```

## Karta v katalogu

Přidej jeden objekt do pole `items` v `assets/catalog.js`. Karty se řadí automaticky podle data. Používej jedinečné ID s pomlčkami a jednu z kategorií `games`, `apps`, `tools`, `guides`, `heart`. Příkaz `node tools/check-catalog.mjs --list` zobrazí aktuální seznam ID a kategorií.

```js
{
  id: "kratke-jedinecne-id", // Jedinečný slug; před návrhem ověř seznam příkazem --list.
  category: "apps", // Jedna z kategorií games, apps, tools, guides, heart.
  date: "YYYY-MM-DD", // Datum původního příspěvku; pokud není známé, celé pole vynech.
  title: "Název příspěvku", // Skutečný název, bez domýšlení.
  description: "Jedna stručná česká věta podle skutečného příspěvku.",
  post: "https://www.facebook.com/...", // Volitelné; vynech, pokud zdrojový příspěvek nemá ověřenou URL.
  image: "assets/news/fb-kratke-jedinecne-id.jpg", // Volitelné; jen existující lokální náhled.
  appUrl: "https://...", // Volitelné; jen ověřená veřejně dostupná aplikace nebo hra.
  primaryLabel: "Vyzkoušet zdarma", // Volitelné; popisek odkazu appUrl.
  links: [["Popisek odkazu", "https://..."]], // Volitelné; pouze ověřené odkazy.
  guideId: "kratke-jedinecne-id", // Volitelné; pouze pokud návod se stejným ID existuje.
  postSource: "profil", // Volitelné; pouze pro osobní profil, jinak vynech.
  likeId: "kratke-jedinecne-id", // Volitelné; použij shodné s id, pokud má karta lajky.
  privateCode: true // Volitelné; pouze pokud zdrojový kód není veřejný.
}
```

Ponech jen pole, která mají ověřený obsah; zástupné hodnoty i jejich komentáře před předáním odstraň. Obrázek pojmenuj `assets/news/fb-<id>.jpg`; cílový formát je čtverec přibližně 600 × 600 px a velikost do 300 KiB. Ořez nesmí deformovat ani uříznout důležitý obsah; pokud vhodný obrázek není k dispozici, pole `image` vynech. Nevkládej do katalogu dočasnou adresu obrázku z Facebooku.

- `postSource: "profil"` použij pouze pro příspěvek z osobního profilu.
- `appUrl` a `primaryLabel` přidej až po ověření, že aplikace nebo hra funguje veřejně.
- `links` má tvar `[["Popisek odkazu", "https://..."]]`; nepřidávej neověřené ani rozpracované stránky.
- `guideId` použij pouze tehdy, když odpovídající návod existuje v `assets/guides.js`. Nové zdrojové soubory ulož do `assets/snippets/`.
- `likeId` dej shodné s `id`, pokud má karta mít lajky.
- `privateCode: true` použij, když zdrojový kód není veřejný; neveřejný kód do repozitáře nekopíruj.
- `date` vždy znamená datum původního příspěvku. Pole `updated` katalog nepodporuje; připomenutí starší věci nesmí změnit datum původního příspěvku.

**Pipap.cz zatím nepřidávej.** Stránky nejsou nasazené; záznam o nich v historickém seznamu se na webu nezobrazuje. Čekej na výslovné potvrzení, že jsou veřejně dostupné.

## Kontrola před předáním

1. V Node.js 22+ ověř ID, kategorii i lokální obrázek příkazem `node tools/check-catalog.mjs`.
2. Spusť regresní testy validátoru příkazem `node --test tools/check-catalog.test.mjs`.
3. Ručně ověř, že každý odkaz vede na správný veřejný cíl a popis odpovídá celému příspěvku.
4. Copilot po zapracování změny doplní do `CHANGELOG.md` jeden řádek ve formátu `YYYY-MM-DD — Stručný popis změny`.
5. Předej návrh majiteli ke kontrole. Muse nesmí příspěvek sama publikovat ani pushnout; katalog, changelog a kód upravuje Copilot.
