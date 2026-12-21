# Návod pro Copilota: ověření Google API klíče v pipap-tvorba

GitHub 21. 12. 2026 v 17:38 upozornil na možný platný Google API klíč
v repozitáři `314PAP/pipap-tvorba`, soubor `index.html`, řádek 122
(commit `ad3eadc0`). Klíč sem záměrně nekopírujeme.

## Úkol

1. Urči podle použití v aplikaci, zda jde o veřejný Firebase webový API klíč,
   nebo soukromou přihlašovací hodnotu. Do souborů, logů ani odpovědí nikdy
   nevypisuj hodnotu klíče.
2. Veřejnou Firebase webovou konfiguraci nemaž, pokud ji klient potřebuje pro
   Firebase Authentication a Cloud Firestore. Nenahrazuj ji service-account
   klíčem ani jiným tajným údajem.
3. Ověř v Google Cloud skutečná aplikační omezení (HTTP referrery) a API
   omezení. Povol jen potvrzené produkční domény a API nutná pro aktuální
   použití Firebase.
4. Klíč rotuj nebo zneplatni pouze tehdy, když Google Cloud potvrdí, že je
   neomezený, zneužitý, nebo jde ve skutečnosti o soukromý credential.
5. Po změně ověř anonymní přihlášení a lajky na nasazeném webu. Pokud nemáš
   přístup do Google Cloud, nepředstírej ověření a přidej dotaz do sekce níže.

## Důležité

Smazání z aktuálního souboru neodstraní hodnotu z historie commitů. Samo o sobě
to ale neznamená, že je veřejný Firebase webový klíč kompromitovaný; rozhodující
jsou jeho typ, omezení a pravidla Firebase. GitHub alert ponech otevřený, dokud
ověření nepotvrdí správné nastavení nebo bezpečnou rotaci.

## Otázka pro Muse: bezpečné omezení Firebase webového API klíče

GitHub označil hodnotu v `index.html` a `assets/app.js` jako `google_api_key`.
V `assets/app.js` se používá Firebase webová konfigurace pro Firebase
Authentication a Cloud Firestore. Hodnotu klíče sem nekopíruj ani ji nikde
jinde nevypisuj.

Prosím ověř a doplň do této sekce. Nevypisuj hodnotu klíče a nic neměň v Google
Cloud bez potvrzení vlastníka:

1. Zda jde o veřejný Firebase webový klíč, který musí zůstat v klientské
   konfiguraci, nebo o jiný typ klíče. Vysvětli rozdíl oproti soukromému
   service-account klíči.
2. Které přesné aplikační a API restrikce jsou kompatibilní s aktuálním
   použitím Firebase Authentication a Cloud Firestore.
3. Které skutečné produkční domény je třeba povolit pro GitHub Pages a Vercel;
   domény neodhaduj, uveď zdroj, podle kterého se mají potvrdit.
4. Zda je nutné klíč rotovat, nebo stačí omezit jeho použití, a jak ověřit
   přihlášení a lajky po změně bez výpadku.

Nedoporučuj klíč odstranit, pokud tím přestane fungovat Firebase, a nevkládej
do odpovědi žádný klíč ani jiný tajný údaj.
