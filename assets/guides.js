export const guides = [
  {
    id: "apollo-console-mission",
    entryId: "apollo-console-mission",
    title: "ApolloConsoleMission",
    intro: "Parodická animace raketového startu kreslená na aktuální webové stránce. Neodemyká ani nezobrazuje skutečné archivní záběry NASA.",
    steps: [
      "Vytvoř nebo otevři prázdnou testovací HTML stránku, kterou vlastníš.",
      "Otevři vývojářskou konzoli této stránky.",
      "Zkopíruj kód a spusť ho v testovací stránce. Animace zasahuje do jejího obsahu."
    ],
    warning: "Spouštěj pouze na vlastní testovací stránce. Skript mění vzhled stránky a třese jejími prvky. Nikdy nevkládej neznámý kód do konzole běžného webu.",
    codeBlocks: [{ title: "ApolloConsoleMission.js", src: "assets/snippets/apollo-console-mission.js" }]
  },
  {
    id: "streamco2meter",
    entryId: "streamco2meter",
    title: "StreamCo2Meter",
    intro: "Vizuální překryvný panel pro YouTube s orientačním odhadem. Nečte elektroměr ani skutečnou spotřebu zařízení; čísla jsou pouze ilustrativní odhad vytvořený skriptem.",
    steps: [
      "Otevři testovací video na YouTube a vývojářskou konzoli prohlížeče.",
      "Prohlédni si kód a spusť ho pouze na stránce, kterou máš otevřenou ve vlastním prohlížeči.",
      "Panel lze minimalizovat. Pro ukončení a odstranění panelu obnov stránku; opakované spuštění může zanechat další časovače."
    ],
    warning: "Odhad neznamená skutečně naměřené emise ani spotřebu. Používej skript na vlastním testovacím účtu a stránce.",
    codeBlocks: [{ title: "StreamCo2Meter.js", src: "assets/snippets/streamco2meter.js" }]
  },
  {
    id: "matrix-terminal",
    entryId: "matrix-terminal",
    title: "Enter the Matrix...",
    intro: "Dvě varianty vizuálního efektu s padajícími znaky v konzoli prohlížeče. Nejde o terminálový program.",
    steps: [
      "Použij prázdnou lokální testovací HTML stránku, kterou vlastníš.",
      "Vyber jednu variantu a spusť ji v konzoli. První varianta nahradí obsah stránky; druhá přidá průhledné překrytí.",
      "Obnov stránku, aby se efekt ukončil."
    ],
    warning: "Nespouštěj na běžném webu. První varianta vymaže obsah právě otevřené stránky; obě varianty běží až do obnovení stránky.",
    codeBlocks: [
      { title: "Varianta 1 — obsah stránky", src: "assets/snippets/matrix-page.js" },
      { title: "Varianta 2 — průhledné překrytí", src: "assets/snippets/matrix-overlay.js" }
    ]
  },
  {
    id: "youtube-scroller",
    entryId: "youtube-scroller",
    title: "YouTube SCROLLER",
    intro: "Skript přidá ovládací panel do stránky YouTube Shorts a posouvá feed podle zvoleného intervalu.",
    steps: [
      "Otevři YouTube Shorts a vývojářskou konzoli.",
      "Zkopíruj kód do konzole na této stránce.",
      "Uprav interval v ovládacím panelu, spusť tlačítkem START a zastav tlačítkem STOP."
    ],
    warning: "Skript posouvá stránku a může měnit přehrávání videí. Používej ho pouze na vlastním YouTube okně; STOP použij před zavřením nebo dalším používáním stránky.",
    codeBlocks: [{ title: "YouTube-scroller.js", src: "assets/snippets/youtube-scroller.js" }]
  },
  {
    id: "purrping",
    entryId: "purrping",
    title: "PurrPing",
    intro: "Linuxový pomocník, který provede jednotlivý ping zadaného hostitele a přehraje zvuk podle výsledku.",
    steps: [
      "Stáhni soubory purr.mp3 a hiss.mp3 z odkazů na Google Drive a ulož je do složky Stažené soubory.",
      "Přečti si instalační skript a zkontroluj jeho cesty. Předpokládá Debian/Ubuntu, KDE s Konsole a zapisuje do /usr/local/bin.",
      "Spusť instalační příkazy v terminálu. Systém si vyžádá oprávnění správce a nainstaluje přehrávač mpg123.",
      "PurrPing používej pouze pro zařízení nebo síť, kterou smíš diagnostikovat. Pro odebrání spusť samostatný blok níže."
    ],
    warning: "Instalace vyžaduje oprávnění správce a mění systémové soubory. Před spuštěním si kód přečti. Pinguj jen hostitele, k jejichž testování máš oprávnění.",
    codeBlocks: [
      { title: "Instalace PurrPing", src: "assets/snippets/purrping-install.sh", language: "bash" },
      { title: "Samostatné odebrání PurrPing", src: "assets/snippets/purrping-remove.sh", language: "bash" }
    ]
  },
  {
    id: "mnau-kalkulacka",
    entryId: "mnau-kalkulacka",
    title: "Mnau Kalkulačka",
    intro: "Instalační skript pro položku v nabídce KDE, která spustí KCalc a přehraje kočičí zvuk.",
    steps: [
      "Předem nainstaluj KCalc a ulož soubor mnau.mp3 do složky Stažené soubory.",
      "Pro přehrání zvuku musí být dostupný mpg123 nebo ffplay; instalační skript je sám neinstaluje.",
      "Zkontroluj instalační skript. Zkopíruje zvuk do ~/tmp a vytvoří spouštěč v /usr/local/bin.",
      "Spusť instalační blok v terminálu; změna systémových umístění vyžaduje oprávnění správce.",
      "Blok pro odebrání je samostatný a odstraňuje pouze soubory vytvořené tímto návodem."
    ],
    warning: "Skript používá sudo a zapisuje do systémových složek. Před spuštěním zkontroluj obsah; instalační a odinstalační bloky jsou oddělené.",
    codeBlocks: [
      { title: "Instalace Mnau Kalkulačky", src: "assets/snippets/mnau-kalkulacka-install.sh", language: "bash" },
      { title: "Samostatné odebrání", src: "assets/snippets/mnau-kalkulacka-remove.sh", language: "bash" }
    ]
  },
  {
    id: "photos-to-pdf",
    entryId: "photos-to-pdf",
    title: "Fotky do Full HD s ImageMagickem",
    intro: "Hromadné zmenšení JPG, JPEG a PNG obrázků na maximálně 1920 × 1080 pixelů. Složky se zachovají a původní soubory zůstanou beze změny.",
    steps: [
      "Nainstaluj ImageMagick: sudo apt update && sudo apt install imagemagick.",
      "Připrav složku prace s obrázky. Příkazy spusť z její nadřazené složky.",
      "Vytvoř výstupní složku příkazem mkdir -p ./vystup.",
      "Spusť skript. Zpracuje JPG, JPEG a PNG a uloží kopie do ./vystup se zachovanou strukturou podsložek."
    ],
    warning: "Zkontroluj, že stojíš ve správné nadřazené složce: skript čte ./prace a zapisuje do ./vystup. Nepracuje s jinými formáty.",
    codeBlocks: [{ title: "Hromadné zmenšení obrázků (bash)", src: "assets/snippets/imagemagick-full-hd.sh", language: "bash" }]
  }
];
