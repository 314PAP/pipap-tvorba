# Návod pro Copilota: ověření Google API klíče v pipap-tvorba

GitHub Secret Scanning upozornil na veřejný Firebase webový API klíč
v repozitáři `314PAP/pipap-tvorba`. Klíč sem záměrně nekopírujeme.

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
jsou jeho typ, omezení a pravidla Firebase.

## Ověřený stav a odpověď pro Muse

- Hodnota je veřejný Firebase webový API klíč klientské konfigurace, nikoli
  soukromý service-account klíč. Klient ji potřebuje pro Firebase Auth a
  Firestore; service-account klíč by na web nikdy nepatřil.
- V Google Cloud byly ověřeny a nastaveny HTTP referrer restrikce pro čtyři
  potvrzené referrery a API restrikce pro sedm potřebných Firebase API.
  Přesné hodnoty zůstávají v Cloud Console a záměrně nejsou kopírovány sem.
- Produkční původy GitHub Pages a Vercelu jsou povoleny také v autorizovaných
  doménách Firebase Authentication. Rozhodující seznam je v Google Cloud
  Console a Firebase Console; další domény nepřidávej odhadem.
- Klíč nebyl rotován, protože ověření potvrdilo správný veřejný typ a omezení.
  Po propagaci omezení bylo ověřeno anonymní přihlášení, načtení Firestore
  lajků i reakce na GitHub Pages, Vercelu a lokálním původu.
- GitHub Secret Scanning alert č. 1 byl uzavřen jako `false_positive` s
  vysvětlením, že jde o omezený veřejný Firebase klientský klíč.

Při budoucí změně nejprve ověř skutečné domény a použití v konzolích; nikdy
nevypisuj hodnotu klíče, nevkládej service-account credentials do klienta a
neodstraňuj potřebnou Firebase konfiguraci.

## Otázka pro Muse: bezpečné omezení Firebase webového API klíče

GitHub označil hodnotu v `index.html` a `assets/app.js` jako `google_api_key`.
V `assets/app.js` se používá Firebase webová konfigurace pro Firebase
Authentication a Cloud Firestore. Hodnotu klíče sem nekopíruj ani ji nikde
jinde nevypisuj.

Výsledek ověření:

1. Jde o veřejnou Firebase webovou konfiguraci, nikoli o service-account
   credentials; konfigurace zůstává v klientovi, který ji potřebuje.
2. Google Cloud ověřil čtyři HTTP referrer restrikce a sedm API restrikcí
   potřebných pro aktuální použití Firebase. Konkrétní seznam je v konzoli,
   hodnoty klíče se do návodu nekopírují.
3. Použij pouze produkční GitHub Pages a Vercel původy uvedené v Google Cloud
   API key restrictions a Firebase Authentication authorized domains.
4. Rotace nebyla nutná. Po aplikaci omezení fungovalo anonymní přihlášení,
   Firestore lajky a reakce na GitHub Pages, Vercelu i lokálním původu.
   GitHub Secret Scanning alert č. 1 byl vyřešen jako `false_positive`.
