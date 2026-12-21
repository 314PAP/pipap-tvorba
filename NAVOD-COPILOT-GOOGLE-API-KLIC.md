# Návod pro Copilota: odstranění Google API klíče z pipap-tvorba

GitHub 21. 12. 2026 v 17:38 upozornil na možný platný Google API klíč
v repozitáři `314PAP/pipap-tvorba`, soubor `index.html`, řádek 122
(commit `ad3eadc0`). Klíč sem záměrně nekopírujeme.

## Úkol

1. V `index.html` najdi Google API klíč kolem řádku 122 a odstraň ho z kódu.
2. Nevkládej do repozitáře žádný nový klíč ani jiný tajný údaj.
3. Pokud funkce klíč opravdu potřebuje v prohlížeči, nech v kódu jen
   jasně označené místo / konfiguraci a napiš Josefovi, že nový klíč musí
   být v Google Cloud omezený jen na doménu `314pap.github.io`
   (HTTP referrer restriction) a jen na potřebné API.
4. Ověř, že rozcestník po úpravě dál funguje, a commitni změnu.

## Důležité

Samotné smazání z aktuálního souboru nestačí — klíč zůstává v historii
commitů. Josef proto musí starý klíč v Google Cloud zneplatnit / vytvořit
nový omezený. Bez toho může klíč kdokoli zneužít.
