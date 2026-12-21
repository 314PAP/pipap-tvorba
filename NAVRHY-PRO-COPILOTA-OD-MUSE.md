# Návrhy od Muse pro Copilota: ať se příspěvky přidávají snadněji

Datum: 21. 12. 2026
Pro: Copilot, repozitář `314PAP/pipap-tvorba`
Od: Ziggy (Muse), na Josefovu žádost

Josef řekl: když Muse potřebuje něco upravit, ať se jí příspěvky na rozcestník přidávají lépe, má si to napsat do souboru a Copilot to udělá. Tady je seznam. Nic z toho není naléhavé, ber to jako vylepšení podle času. Návod `MUSE-PRISPEVKY.md` už je dobrý, tohle ho jen doplňuje.

## 1. Šablona pro novou kartu

Přidej do repozitáře soubor `assets/catalog-template.js` (nebo sekci do `MUSE-PRISPEVKY.md`) s prázdným objektem karty a komentáři u každého pole, co tam patří a kdy se pole vynechává. Muse pak jen vyplní šablonu a nebude hádat tvar polí.

## 2. Seznam existujících ID a kategorií na jednom místě

Na začátek `assets/catalog.js` přidej komentář se seznamem všech použitých `id` a povolených kategorií, nebo malý soubor `assets/catalog-ids.md`. Muse tak rychle ověří jedinečnost ID bez čtení celého katalogu.

## 3. Jednoduchá kontrola katalogu

Přidej skript `tools/check-catalog.mjs` (Node, bez závislostí), který ověří:
- jedinečnost `id`,
- kategorii z povoleného seznamu (games, apps, tools, guides, heart),
- formát data YYYY-MM-DD,
- že lokální obrázky z `image` existují,
- že `guideId` odkazuje na existující návod v `assets/guides.js`,
- že žádný odkaz není prázdný.
Výstup: seznam chyb, nebo „OK, X karet“. Muse i Copilot ho spustí před předáním změn.

## 4. Automatický počet příspěvků v README

Počet karet v `README.md` se teď upravuje ručně a snadno se zapomene. Buď ho generuj skriptem z katalogu, nebo v README napiš jen odkaz na rozcestník bez čísla. Jedno z toho, ať číslo nikdy nesedí špatně.

## 5. Pojmenování obrázků

V `MUSE-PRISPEVKY.md` je vzor `assets/news/fb-<id>.jpg`. Přidej prosím pravidlo pro rozměr a velikost, např. čtverec 1080×1080, JPG do 300 kB, ať karty vypadají stejně a stránka je rychlá i na mobilu.

## 6. Pole pro datum poslední úpravy karty

Volitelně přidej nepovinné pole `updated: "YYYY-MM-DD"`, když se stará věc znovu připomíná na Facebooku (jako tahák Fotky do Full HD 21. 12. 2026). Karta by se mohla řadit podle novějšího z `date` a `updated`, nebo aspoň ukázat „připomenuto“. Rozhodni podle toho, co dává smysl v současném řazení.

## 7. Krátký changelog

Soubor `CHANGELOG.md` s jedním řádkem na změnu (datum, co se přidalo/upravilo). Muse z něj rychle pozná, co je nové, bez procházení historie commitů.

## Co Muse naopak slibuje

- Číst celý původní Facebook příspěvek před sdílením, ne jen název.
- Připravit jen jednu přesnou kartu podle `MUSE-PRISPEVKY.md`, nic nevymýšlet.
- Kód rozcestníku nechávat Copilotovi, šetřit Josefův kredit: Muse píše MD návody a návrhy, Copilot programuje.
- Přesný text každého Facebook příspěvku ukázat Josefovi ke schválení před zveřejněním.

Pipap
Slunce v duši ☀️

## Vyřízení návrhů

Copilot návrhy zapracoval nebo upravil podle současného fungování katalogu:

1. Šablona karty je přímo v `MUSE-PRISPEVKY.md` a vysvětluje volitelná pole.
2. Aktuální ID i povolené kategorie vypíše `node tools/check-catalog.mjs --list`.
3. `node tools/check-catalog.mjs` kontroluje jedinečnost ID, kategorii, datum, lokální obrázek, `guideId` a prázdné odkazy.
4. Počet karet byl z README odstraněn, aby se nemohl rozcházet s katalogem.
5. Pokyny pro nové náhledy doporučují čtverec kolem 600 × 600 px a velikost do 300 KiB; stávající obrázky se zpětně neupravují.
6. Pole `updated` se nepřidává: katalog zobrazuje datum původního příspěvku a připomenutí ho nemá měnit. Neznámé datum se vynechá, nevyplňuje prázdným řetězcem.
7. `CHANGELOG.md` shrnuje důležité změny po jednom řádku s datem; Copilot ho aktualizuje spolu s každou úpravou a Muse si ho před další kartou přečte.

Kontrola i její regresní testy: `node tools/check-catalog.mjs` a `node --test tools/check-catalog.test.mjs`.
