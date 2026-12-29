export const categoryNames = {
  games: "Hra",
  apps: "Aplikace",
  tools: "Nástroj",
  guides: "Návod",
  heart: "Srdcem"
};

export const sections = {
  games: {
    title: "Hry",
    description: "Hry od Pipap. Kliknutím na obrázek nebo název se hra rovnou otevře."
  },
  apps: {
    title: "Aplikace",
    description: "Malé aplikace a užitečné nápady. Odkazy, zdrojové příspěvky a lajky najdeš přímo u jednotlivých karet."
  },
  tools: {
    title: "Nástroje a skripty",
    description: "Skripty a drobné nástroje. U vybraných příspěvků je připravený přehledný návod s kódem."
  },
  guides: {
    title: "Návody a taháky",
    description: "Praktické tipy, návody a pomůcky z příspěvků Pipap."
  }
};

export const items = [
  {
    id: "aural",
    category: "apps",
    date: "2026-12-28",
    title: "Aural",
    description: "Relaxační aplikace pro uzemnění 5-4-3-2-1 s hudbou a barevnými skleněnými tlačítky.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0fgrR2L1G3rPzxhFMaKABXX7vpsv8NmqFYvL2jVjohFU7Ygvp37W1NDmw6vRWN3CPl",
    image: "assets/news/fb-aural.jpg?v=2",
    appUrl: "https://314pap.github.io/aural/",
    primaryLabel: "Vyzkoušet zdarma",
    links: [
      ["Přehrát reel", "https://www.facebook.com/reel/1222559140201376"],
      ["Zobrazit kód", "https://github.com/314PAP/aural", "code"]
    ],
    likeId: "aural"
  },
  {
    id: "hudba-podle-vajbu",
    category: "apps",
    date: "2026-12-23",
    title: "Hudba podle vajbu",
    description: "Moje YouTube playlisty podle nálady: jungle, hip-hop, reggae, dancehall, tekno i chill.",
    appUrl: "https://www.youtube.com/@314PAP/playlists",
    primaryLabel: "Poslouchat zdarma",
    links: [["YouTube kanál PIPAP", "https://www.youtube.com/@314PAP"]],
    likeId: "hudba-podle-vajbu"
  },
  {
    id: "raketak",
    category: "games",
    date: "2026-12-22",
    title: "Rakeťák — Orbitální úder",
    description: "Uhýbej asteroidům a vydrž co nejdéle v nové hře zdarma.",
    post: "https://facebook.com/61575936766863/posts/pfbid07jfPJ99hzH1vzWNNndpkMooDyZpKdNQx9j78fEsJSXjibEg7CvanpPv687mpDntFl/",
    image: "assets/news/fb-raketak.jpg",
    appUrl: "https://314pap.github.io/raketak/",
    primaryLabel: "Hrát zdarma",
    likeId: "raketak"
  },
  {
    id: "vanocni-preziti",
    category: "games",
    date: "2026-12-21",
    title: "Vánoční přežití",
    description: "Vánoční dobrodružství s jezevčicí Betynkou. Zvládneš cestu až k 10. levelu?",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0smefZjP8qd47eqotv2DP5DL1i9Ns6K8x5tUs4beb4YVqtTNCeLtTzQrSTDuVssFLl",
    image: "assets/news/christmas.jpg",
    appUrl: "https://314pap.github.io/vanocni-preziti/",
    primaryLabel: "Hrát zdarma",
    links: [["Zobrazit kód", "https://github.com/314PAP/vanocni-preziti", "code"]],
    likeId: "vanocni-preziti"
  },
  {
    id: "slunce-v-dusi",
    category: "apps",
    date: "2026-12-20",
    title: "Slunce v duši — 1 minuta klidu",
    description: "Krátké dechové cvičení. Slunce roste při nádechu a zmenšuje se při výdechu.",
    post: "https://www.facebook.com/61573827497355/posts/pfbid02aCAxBNPjEoCK6yt7PpjfBGefT73pJLWs4b2rGzzu9dwEoZDeRGehpdnFfbxmTJjjl",
    postSource: "profil",
    image: "assets/news/slunce.jpg",
    appUrl: "https://314pap.github.io/slunce-v-dusi/",
    primaryLabel: "Vyzkoušet zdarma",
    links: [
      ["Přehrát reel", "https://www.facebook.com/reel/1078969341889842/"],
      ["Zobrazit kód", "https://github.com/314PAP/slunce-v-dusi", "code"]
    ],
    likeId: "slunce-v-dusi"
  },
  {
    id: "neonovy-had",
    category: "games",
    date: "2026-12-19",
    title: "Neonový 3D Had",
    description: "Klasický had v neonovém 3D kabátě. Čeká tě i souboj s bossem.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02HGvK7djogA9bssiqv4Uq4Jrxktk9h8pWUF8zFBRej6GJkGh7dHqhknzPJDLTFGKHl",
    image: "assets/news/snake.jpg",
    appUrl: "https://had-pipap.vercel.app/",
    primaryLabel: "Hrát zdarma",
    privateCode: true,
    links: [["Otevřít příspěvek na Facebooku", "https://www.facebook.com/pipap.tvorba/posts/pfbid02HGvK7djogA9bssiqv4Uq4Jrxktk9h8pWUF8zFBRej6GJkGh7dHqhknzPJDLTFGKHl"]],
    likeId: "neonovy-had"
  },
  {
    id: "apollo-console-mission",
    category: "tools",
    date: "2026-07-15",
    title: "ApolloConsoleMission",
    description: "Parodická animace raketového startu v konzoli prohlížeče — nejde o skutečné záběry NASA.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0TeZQTMUPVswtVA3S7R1pnTRUCWyiwb6Arfxe6cscFU3RSquSUaWhwRZz7gqofwjSl",
    image: "assets/news/fb-apollo-console-mission.jpg",
    guideId: "apollo-console-mission"
  },
  {
    id: "gamble-hub",
    category: "games",
    date: "2026-06-21",
    title: "GAMBLE HUB",
    description: "Neonová retro herní platforma se šesti hrami a žebříčkem hráčů.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0329CRUog4n6TohmqWBuDV8vfd2UpT6WP1Gwhz1pQdTBKzqabNvmkW3AqPn1bNZUN6l",
    image: "assets/news/gamble.jpg",
    appUrl: "https://314pap.github.io/GAMBLE-HUB/",
    primaryLabel: "Hrát zdarma",
    links: [["Zobrazit kód", "https://github.com/314PAP/GAMBLE-HUB", "code"]],
    likeId: "gamble-hub"
  },
  {
    id: "streamco2meter",
    category: "tools",
    date: "2026-02-25",
    title: "StreamCo2Meter",
    description: "Vizuální orientační odhad CO₂ při sledování YouTube; nejde o měření skutečné spotřeby.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0Q4x7k5ipfb3FhvNMiNkhgPMWV5Y1gEyyVA7DSkfYajrGsgSu5rf1NnKm6gkb8Jjel",
    image: "assets/news/fb-streamco2meter.jpg",
    guideId: "streamco2meter"
  },
  {
    id: "matrix-terminal",
    category: "tools",
    date: "2026-02-19",
    title: "Enter the Matrix...",
    description: "Efekt digitálního deště znaků spuštěný v konzoli prohlížeče.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0D3R83Fzc8gbna82Q92qsBymp5R2Jk4nctxAq8YVj2d1psk6WPtUMWnVu6Y4m1B4gl",
    image: "assets/news/fb-matrix-terminal.jpg",
    guideId: "matrix-terminal"
  },
  {
    id: "youtube-scroller",
    category: "tools",
    date: "2026-02-18",
    title: "YouTube SCROLLER",
    description: "Ovládací panel pro YouTube Shorts, který posouvá stránku podle zvoleného intervalu.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0GSKgfuRMpqimBJ1tNao8WUPxPG3hou7kAh2xcFwBRmJpUFiWz1Q8ov4aERaSXarsl",
    image: "assets/news/fb-youtube-scroller.jpg",
    guideId: "youtube-scroller",
    links: [["Otevřít YouTube Shorts", "https://www.youtube.com/shorts/"]]
  },
  {
    id: "gemini-guide",
    category: "guides",
    date: "2026-02-16",
    title: "Vylepši své AI asistenty",
    description: "Návod, jak zprovoznit a vyladit AI asistenta Gemini.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02eDZ8fhuD1B9fuMc5su4BQvw5qy4JceWvHCXkbgou1JdG42PtT99t4TVsAV6r5fe3l",
    image: "assets/news/fb-gemini-guide.jpg",
    links: [["Otevřít Gemini", "https://gemini.google.com/"]]
  },
  {
    id: "ai-dice-challenge",
    category: "games",
    title: "AI kostková výzva",
    description: "Interaktivní kostková hra s AI osobnostmi a chatem. Troufneš si na ně?",
    image: "assets/games/ai-dice.svg",
    appUrl: "https://314pap.github.io/AI-Dice-Challenge/",
    primaryLabel: "Hrát zdarma",
    links: [["Zobrazit kód", "https://github.com/314PAP/AI-Dice-Challenge", "code"]],
    likeId: "ai-dice-challenge"
  },
  {
    id: "photos-to-pdf",
    category: "guides",
    date: "2025-07-30",
    title: "Fotky do Full HD s ImageMagickem",
    description: "Návod pro Linux: hromadně zmenši fotografie do Full HD a zachovej jejich složky.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0kFTveGyGvyRtdR1YVdt3TS6f7zSKF6JmkUQhpayknMFr6Vc4XpmupBfwJDb7AbXRl",
    image: "assets/news/imagemagick.jpg",
    guideId: "photos-to-pdf"
  },
  {
    id: "purrping",
    category: "tools",
    date: "2025-07-07",
    title: "PurrPing",
    description: "Jednoduchý Linuxový ping s kočičími zvuky a položkou v nabídce aplikací.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02uCYFeLKv3GqWnhQGz89JmoQPajwKLniGX9RZ7HB8jkUQ5LjKz6wtXkJGVe98AUjql",
    image: "assets/news/fb-purrping.jpg",
    guideId: "purrping",
    links: [
      ["Stáhnout zvuk purr.mp3", "https://drive.google.com/file/d/1Yd8tF3L8VYzIuAG1UlUyPITj007gT2EH/view?usp=sharing"],
      ["Stáhnout zvuk hiss.mp3", "https://drive.google.com/file/d/1KxmIj0ga4qyT3Q2qwHymd4DTKf0jc6dR/view?usp=sharing"]
    ]
  },
  {
    id: "mnau-kalkulacka",
    category: "tools",
    date: "2025-07-06",
    title: "Mnau Kalkulačka",
    description: "Linuxový spouštěč kalkulačky KCalc s kočičím zvukem.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0EB3y74bA5xGziuPP1E53b5rx7dR8VTznm4besFqdLZGeDxq7xCgiDefKsmHKDvhyl",
    image: "assets/news/fb-mnau-kalkulacka.jpg",
    guideId: "mnau-kalkulacka",
    links: [["Stáhnout soubor na Google Drive", "https://drive.google.com/file/d/1FiKZFgfSzVL7-LpMVk6_Px3kHwxu91zU/view?usp=sharing"]]
  },
  {
    id: "podkast-drive",
    category: "guides",
    date: "2025-07-02",
    title: "Podkást — tahák k ukládání na Google Drive",
    description: "Přehledný tahák pro ukládání souborů na Google Disk.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02cxVZa7yyvWHDZC6fiFtQdtFpWe5wK7nvDD1EjU9CCawmZWJe93uwCZrRgaeRLKyLl",
    links: [["Otevřít tahák na Google Drive", "https://drive.google.com/file/d/1xP5xyesxMDFfJfIPBsGIU8JG4mEgPIAV/view?usp=sharing"]]
  },
  {
    id: "night-light",
    category: "guides",
    date: "2025-06-04",
    title: "Noční režim / Night Light",
    description: "Jak zapnout noční osvětlení ve Windows 10.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02nAe6Jc2nRPJnVPSNpVDr4e6Lyg4Y4XziUKeWBJjiHoYUTB9oM7JAEjZe2j7eEyuJl",
    image: "assets/news/fb-night-light.jpg",
    links: [["Otevřít návod na Google Drive", "https://drive.google.com/file/d/1eTIE-JiCjoJ0Wkwj5GD2huj0EU4uya9F/view?usp=sharing"]]
  },
  {
    id: "mac-screenshot",
    category: "guides",
    date: "2025-06-04",
    title: "ScreenShot pro macOS",
    description: "Tip na snímky obrazovky na Macu s Karabiner-Elements.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0C4C1T4Whfmn1FMyzdZ4vCyJzFscCPHGRLbZxZH11PEteuqZ5oQGFHwEnWMtywQTFl",
    image: "assets/news/fb-mac-screenshot.jpg",
    links: [
      ["Karabiner-Elements", "https://karabiner-elements.pqrs.org/"],
      ["Stáhnout soubor na Google Drive", "https://drive.google.com/file/d/11X9pQVwtXA2GPFlBn9uHZABcnzf783zn/view?usp=sharing"]
    ]
  },
  {
    id: "restart-kde",
    category: "guides",
    date: "2025-06-02",
    title: "Restart KDE Plasma",
    description: "Rychlý tip, jak restartovat prostředí KDE Plasma v Linuxu.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02ZE9YEdrSpgmcqp3iyLVeNoTVkovrHce7MNTvEVgpVWw4unBv5eioY7WdzxPoXKi4l",
    image: "assets/news/fb-restart-kde.jpg"
  },
  {
    id: "linux-backup-drive",
    category: "guides",
    date: "2025-06-01",
    title: "Zálohování na Google Disk",
    description: "Tipy pro zálohování souborů na Google Disku v Linuxu.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02cUKLoqG8QYcbRU4GBDKaFKCDgZJpFiUDKE3GXdhAq91hhk3ANAkiuha8HQ25bp3Hl",
    image: "assets/news/fb-linux-backup-drive.jpg"
  },
  {
    id: "double-commander",
    category: "guides",
    date: "2025-06-01",
    title: "Double Commander",
    description: "Tip na praktický dvoupanelový správce souborů pro Linux.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0ZdJSrpkq4ykwVZBu5A32qX25jisV2fsbGxCFhzvwemBepFV3BXcc6g5qKqHcMTL6l",
    image: "assets/news/fb-double-commander.jpg"
  },
  {
    id: "voice-diary",
    category: "guides",
    date: "2025-06-01",
    title: "Rychlý hlasový deník",
    description: "Nápad na rychlé zaznamenávání myšlenek v Androidu hlasem.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0sZXa5Ec9ntcc47qx6aeGsDkqwRguvfuRVM7J9RJEARPjYhDZNEEG1BuL9E958Jptl",
    image: "assets/news/fb-voice-diary.jpg"
  },
  {
    id: "herbal-guide",
    category: "guides",
    date: "2025-05-16",
    title: "Bylinkový tahák — louky a pastviny",
    description: "Tahák k bylinám z luk a pastvin: kopřiva, pampeliška, sedmikráska a další.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid023LDgt7ZnwUbFKFFJagyymAKrGrR66CvrejUhtX3Mh84KN6uodTLHV7QsQyFANkzul",
    image: "assets/news/fb-herbal-guide.jpg",
    links: [["Otevřít tahák na Google Drive", "https://drive.google.com/file/d/1C9AdYiYsxSKQZLJAxm--1iepXZaoG0-s/view?usp=sharing"]]
  },
  {
    id: "aum-ganesha",
    category: "heart",
    date: "2025-05-30",
    title: "AUM GANESHA",
    description: "Meditační mantra pro klidnou chvíli.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0eNcvukSfVXSayiTWUxZXmFBQhJxTALHQrHCjeT2bpVpz98kyvDfxSVojqTUbGHinl",
    image: "assets/news/fb-aum-ganesha.jpg"
  },
  {
    id: "jhvH",
    category: "heart",
    date: "2025-05-17",
    title: "JHVH — יהוה",
    description: "Duchovní a meditativní příspěvek.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid02xLA2gc6Dm3W5ndJUTSwafUhqGQ8TxiPDLPqvuJhZWwLaxx3GqYjA1wYRpYyVyTyJl",
    image: "assets/news/fb-jhvH.jpg"
  },
  {
    id: "dna-mozek-srdce",
    category: "heart",
    date: "2025-05-17",
    title: "Možná už to tu bylo...",
    description: "Zamyšlení nad DNA, mozkem a srdcem.",
    post: "https://www.facebook.com/pipap.tvorba/posts/pfbid0rUJ5RtceGJ8fasbzXEDwAFqdrZ9YQKLQLsDsaTg7zzh8L9qvBjAbiEsGq7X2MSWWl",
    image: "assets/news/fb-dna-mozek-srdce.jpg"
  }
];
