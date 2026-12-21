import { categoryNames, items, sections } from "./catalog.js";
import { guides } from "./guides.js";

const firebaseConfig = {
  apiKey: "AIzaSyDLYf5tjJFrJ4xqoX0VaXfetIvJnu8hxd8",
  authDomain: "tvorba-rozcestnik.firebaseapp.com",
  projectId: "tvorba-rozcestnik",
  storageBucket: "tvorba-rozcestnik.firebasestorage.app",
  messagingSenderId: "760421150252",
  appId: "1:760421150252:web:2aeeec89eba31120662b89"
};

let firebaseSession;

function normalizeText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("cs");
}

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeLink(label, href, className = "secondary-link", external = true) {
  const link = makeElement("a", className, label);
  link.href = href;
  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function dateLabel(date) {
  if (!date) return "";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(year, month - 1, day, 12));
}

function getAction(item) {
  if (item.appUrl) {
    const label = item.primaryLabel || (item.category === "games" ? "Hrát zdarma" : "Otevřít aplikaci");
    return { href: item.appUrl, label, external: true };
  }
  if (item.guideId) {
    return { href: `navod.html?id=${encodeURIComponent(item.guideId)}`, label: "Přečíst návod a zobrazit kód", external: false };
  }
  if (item.post) {
    return { href: item.post, label: "Otevřít příspěvek na Facebooku", external: true };
  }
  const firstLink = item.links?.[0];
  if (firstLink) return { href: firstLink[1], label: firstLink[0], external: true };
  return null;
}

function makeMeta(item, className) {
  const meta = makeElement("div", className);
  meta.append(makeElement("span", "category-label", categoryNames[item.category] || "Příspěvek"));
  if (item.date) {
    const time = makeElement("time", "", dateLabel(item.date));
    time.dateTime = item.date;
    meta.append(time);
  }
  if (item.postSource === "profil") meta.append(makeElement("span", "", "Příspěvek z profilu"));
  return meta;
}

function likeStatus(button, text, isError = false) {
  const status = button.closest(".like-area")?.querySelector(".like-status");
  if (!status) return;
  status.textContent = text;
  status.dataset.error = String(isError);
}

function formatLikeCount(count) {
  if (count === 1) return "lajk";
  if (count >= 2 && count <= 4) return "lajky";
  return "lajků";
}

function renderLikeButton(button, count, liked) {
  button.disabled = false;
  button.dataset.ready = "true";
  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute("aria-label", `${liked ? "Odebrat lajk" : "To se mi líbí"}; ${count} ${formatLikeCount(count)}`);
  button.replaceChildren(
    makeElement("span", "like-heart", liked ? "♥" : "♡"),
    makeElement("span", "", String(count)),
    makeElement("span", "", liked ? "Lajkováno" : "To se mi líbí")
  );
}

async function getFirebaseSession() {
  if (!firebaseSession) {
    const attempt = (async () => {
      const [appModule, authModule, firestoreModule] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js")
      ]);
      const app = appModule.getApps().length ? appModule.getApp() : appModule.initializeApp(firebaseConfig);
      const auth = authModule.getAuth(app);
      const credential = await authModule.signInAnonymously(auth);
      return { firestoreModule, db: firestoreModule.getFirestore(app), uid: credential.user.uid };
    })();
    firebaseSession = attempt.catch((error) => {
      firebaseSession = undefined;
      throw error;
    });
  }
  return firebaseSession;
}

async function refreshLike(button, session) {
  const { firestoreModule, db, uid } = session;
  const itemId = button.dataset.like;
  const userRef = firestoreModule.doc(db, "likes", itemId, "users", uid);
  const countRef = firestoreModule.collection(db, "likes", itemId, "users");
  const [userLike, countSnapshot] = await Promise.all([
    firestoreModule.getDoc(userRef),
    firestoreModule.getCountFromServer(countRef)
  ]);
  renderLikeButton(button, countSnapshot.data().count || 0, userLike.exists());
}

async function loadLike(button) {
  if (button.dataset.loading === "true") return;
  button.dataset.loading = "true";
  button.disabled = true;
  button.textContent = "Načítám lajky…";
  likeStatus(button, "Připojuji se k bezplatnému úložišti lajků.");
  try {
    const session = await getFirebaseSession();
    await refreshLike(button, session);
    likeStatus(button, "Počet lajků je aktuální.");
  } catch (error) {
    button.disabled = false;
    button.dataset.ready = "false";
    button.textContent = "Zkusit znovu načíst lajky";
    likeStatus(button, "Lajky se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.", true);
    console.error("Firebase like loading failed", error);
  } finally {
    button.dataset.loading = "false";
  }
}

async function toggleLike(button) {
  button.disabled = true;
  likeStatus(button, "Ukládám lajk…");
  try {
    const session = await getFirebaseSession();
    const { firestoreModule, db, uid } = session;
    const userRef = firestoreModule.doc(db, "likes", button.dataset.like, "users", uid);
    if (button.getAttribute("aria-pressed") === "true") {
      await firestoreModule.deleteDoc(userRef);
    } else {
      await firestoreModule.setDoc(userRef, { createdAt: firestoreModule.serverTimestamp() });
    }
    await refreshLike(button, session);
    likeStatus(button, "Lajk je uložen.");
  } catch (error) {
    button.disabled = false;
    likeStatus(button, "Lajk se nepodařilo uložit. Zkus to znovu.", true);
    console.error("Firebase like update failed", error);
  }
}

function attachLikeControls(container) {
  for (const button of container.querySelectorAll("[data-like]")) {
    const details = button.closest("details");
    if (!details) continue;

    details.addEventListener("toggle", () => {
      if (details.open && button.dataset.ready !== "true") void loadLike(button);
    });
    button.addEventListener("click", () => {
      if (button.dataset.ready !== "true") {
        void loadLike(button);
        return;
      }
      void toggleLike(button);
    });
  }
}

function makeLikeArea(item) {
  const area = makeElement("div", "like-area");
  const button = makeElement("button", "like-button", "Načíst lajky");
  button.type = "button";
  button.dataset.like = item.likeId;
  button.dataset.ready = "false";
  button.setAttribute("aria-pressed", "false");
  const status = makeElement("p", "like-status", "Lajky se načtou po rozkliknutí.");
  status.setAttribute("aria-live", "polite");
  area.append(button, status);
  return area;
}

function makeExtras(item) {
  const links = (item.links || []).filter(([, href]) => href !== item.appUrl && href !== item.post);
  if (!item.post && !links.length && !item.likeId) return null;

  const details = makeElement("details", "extras");
  const summary = makeElement("summary", "", item.likeId ? "Další odkazy a lajky" : "Další odkazy");
  const content = makeElement("div", "extras-content");
  if (item.privateCode) content.append(makeElement("p", "private-note", "Zdrojový kód této hry není veřejně dostupný."));
  for (const [label, href] of links) content.append(makeLink(label, href));
  if (item.post) content.append(makeLink(item.postSource === "profil" ? "Zdrojový příspěvek na profilu" : "Zdrojový příspěvek na Facebooku", item.post));
  if (item.likeId) content.append(makeLikeArea(item));
  details.append(summary, content);
  return details;
}

function setAction(container, item) {
  const action = getAction(item);
  if (!action) return;
  const link = makeLink(action.label, action.href, "primary-link", action.external);
  container.append(link);
}

function makeNewsCard(item) {
  const card = makeElement("article", "story");
  if (!item.image) card.classList.add("story--plain");
  card.dataset.category = item.category;
  card.dataset.search = normalizeText(`${item.title} ${item.description} ${categoryNames[item.category]} ${(item.links || []).map(([label]) => label).join(" ")}`);

  const action = getAction(item);
  if (item.image) {
    const mediaLink = makeLink("", action?.href || item.post || "#", "story-visual", action?.external ?? true);
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = `Náhled: ${item.title}`;
    image.loading = "lazy";
    mediaLink.append(image);
    card.append(mediaLink);
  }

  const body = makeElement("div", "story-body");
  body.append(makeMeta(item, "story-meta"));
  const heading = makeElement("h2");
  if (action) heading.append(makeLink(item.title, action.href, "", action.external));
  else heading.textContent = item.title;
  body.append(heading, makeElement("p", "story-description", item.description));
  const actions = makeElement("div", "story-actions");
  setAction(actions, item);
  const extras = makeExtras(item);
  if (extras) actions.append(extras);
  body.append(actions);
  card.append(body);
  return card;
}

function makeProjectRow(item) {
  const row = makeElement("article", "project-row");
  row.dataset.search = normalizeText(`${item.title} ${item.description} ${(item.links || []).map(([label]) => label).join(" ")}`);
  row.dataset.category = item.category;
  const action = getAction(item);

  const mediaLink = makeLink("", action?.href || item.post || "#", "project-image", action?.external ?? true);
  if (item.image) {
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = `Náhled: ${item.title}`;
    image.loading = "lazy";
    mediaLink.append(image);
  } else {
    mediaLink.append(makeElement("span", "project-image-fallback", item.title));
  }
  row.append(mediaLink);

  const body = makeElement("div", "project-copy");
  body.append(makeMeta(item, "project-meta"));
  const heading = makeElement("h2");
  if (action) heading.append(makeLink(item.title, action.href, "", action.external));
  else heading.textContent = item.title;
  body.append(heading, makeElement("p", "project-description", item.description));
  const actions = makeElement("div", "project-actions");
  setAction(actions, item);
  const extras = makeExtras(item);
  if (extras) actions.append(extras);
  body.append(actions);
  row.append(body);
  return row;
}

function setActiveNav(pageKey) {
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === pageKey) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderHome() {
  setActiveNav("home");
  const feed = items
    .filter((item) => item.post)
    .slice()
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const recentHost = document.querySelector("#recent-feed");
  const archiveHost = document.querySelector("#archive-feed");
  const archive = document.querySelector("#archive-details");
  const archiveSummary = document.querySelector("#archive-summary");
  const recent = feed.slice(0, 6);
  const older = feed.slice(6);

  recentHost.replaceChildren(...recent.map(makeNewsCard));
  archiveHost.replaceChildren(...older.map(makeNewsCard));
  archiveSummary.textContent = `Starší příspěvky (${older.length})`;
  attachLikeControls(document);

  let selectedCategory = "all";
  const search = document.querySelector("#feed-search");
  const status = document.querySelector("#feed-status");
  const empty = document.querySelector("#feed-empty");
  const filters = [...document.querySelectorAll("[data-filter]")];
  const cards = [...document.querySelectorAll(".story")];

  function applyFilters() {
    const query = normalizeText(search.value.trim());
    const filtering = selectedCategory !== "all" || Boolean(query);
    let visibleCount = 0;
    for (const card of cards) {
      const matches = (selectedCategory === "all" || card.dataset.category === selectedCategory)
        && (!query || card.dataset.search.includes(query));
      card.hidden = !matches;
      if (matches) visibleCount++;
    }
    archive.open = filtering && visibleCount > 0;
    empty.hidden = visibleCount > 0;
    status.textContent = `${visibleCount} ${visibleCount === 1 ? "příspěvek" : "příspěvků"}`;
  }

  search.addEventListener("input", applyFilters);
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      selectedCategory = filter.dataset.filter;
      for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
      applyFilters();
    });
  }
}

function renderSection() {
  const requestedCategory = new URLSearchParams(location.search).get("category");
  const section = sections[requestedCategory];
  const title = document.querySelector("#section-title");
  const description = document.querySelector("#section-description");
  const host = document.querySelector("#section-list");
  const search = document.querySelector("#section-search");
  const status = document.querySelector("#section-status");
  const empty = document.querySelector("#section-empty");

  if (!section) {
    title.textContent = "Tato sekce neexistuje";
    description.textContent = "Vyber některou z dostupných sekcí v horní navigaci.";
    host.replaceChildren();
    return;
  }

  document.title = `${section.title} — Pipap`;
  title.textContent = section.title;
  description.textContent = section.description;
  setActiveNav(requestedCategory);
  const sectionItems = items
    .filter((item) => item.category === requestedCategory)
    .slice()
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  host.replaceChildren(...sectionItems.map(makeProjectRow));
  attachLikeControls(host);

  const rows = [...host.querySelectorAll(".project-row")];
  function filterRows() {
    const query = normalizeText(search.value.trim());
    let count = 0;
    for (const row of rows) {
      const matches = !query || row.dataset.search.includes(query);
      row.hidden = !matches;
      if (matches) count++;
    }
    status.textContent = `${count} ${count === 1 ? "položka" : "položek"}`;
    empty.hidden = count > 0;
  }
  search.addEventListener("input", filterRows);
  filterRows();
}

function addGuideCodeBlock(block) {
  const section = makeElement("section", "code-block");
  const heading = makeElement("div", "code-heading");
  heading.append(makeElement("h3", "", block.title));
  const controls = makeElement("div", "code-controls");
  const copy = makeElement("button", "copy-button", "Kopírovat kód");
  copy.type = "button";
  const download = makeLink("Stáhnout soubor", block.src, "download-link", false);
  download.download = "";
  controls.append(copy, download);
  heading.append(controls);

  const frame = makeElement("pre", "code-frame");
  const code = makeElement("code");
  if (block.language) code.className = `language-${block.language}`;
  frame.append(code);
  const status = makeElement("p", "copy-status", "Načítám kód…");
  status.setAttribute("aria-live", "polite");
  section.append(heading, frame, status);

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "Kód je zkopírovaný do schránky.";
      status.dataset.error = "false";
    } catch (error) {
      status.textContent = "Kopírování se nezdařilo. Označ kód v bloku a zkopíruj ho ručně.";
      status.dataset.error = "true";
      console.error("Clipboard copy failed", error);
    }
  });

  void fetch(block.src)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    })
    .then((source) => {
      code.textContent = source;
      status.textContent = "";
    })
    .catch((error) => {
      status.textContent = "Soubor se nepodařilo načíst. Zkus stáhnout zdrojový soubor tlačítkem vedle.";
      status.dataset.error = "true";
      console.error(`Code snippet failed to load: ${block.src}`, error);
    });
  return section;
}

function renderGuide() {
  setActiveNav("tools");
  const guideId = new URLSearchParams(location.search).get("id");
  const guide = guides.find((entry) => entry.id === guideId);
  const host = document.querySelector("#guide-content");
  const back = document.querySelector("#guide-back");
  if (!guide) {
    document.title = "Návod nenalezen — Pipap";
    host.replaceChildren(
      makeElement("h1", "", "Návod nenalezen"),
      makeElement("p", "error-state", "Tento návod není dostupný. Vrať se do sekce nástrojů a otevři jiný příspěvek."),
      makeLink("Otevřít nástroje a návody", "sekce.html?category=tools", "primary-link", false)
    );
    return;
  }

  const item = items.find((entry) => entry.id === guide.entryId);
  if (!item) {
    host.replaceChildren(makeElement("p", "error-state", "K návodu se nepodařilo najít odpovídající příspěvek."));
    return;
  }

  document.title = `${guide.title} — návod a kód — Pipap`;
  back.href = `sekce.html?category=${item.category === "guides" ? "guides" : "tools"}`;
  host.replaceChildren();
  host.append(makeElement("h1", "", guide.title));
  host.append(makeElement("p", "guide-lede", guide.intro));

  const meta = makeElement("div", "guide-meta");
  meta.append(makeElement("span", "category-label", categoryNames[item.category]));
  if (item.date) {
    const time = makeElement("time", "", dateLabel(item.date));
    time.dateTime = item.date;
    meta.append(time);
  }
  host.append(meta);

  if (item.image) {
    const image = document.createElement("img");
    image.className = "guide-art";
    image.src = item.image;
    image.alt = `Ilustrační obrázek k návodu ${guide.title}`;
    image.loading = "lazy";
    host.append(image);
  }

  if (guide.warning) {
    const notice = makeElement("aside", "notice");
    notice.append(makeElement("strong", "", "Než začneš"));
    notice.append(document.createTextNode(guide.warning));
    host.append(notice);
  }

  const stepsSection = makeElement("section", "guide-section");
  stepsSection.append(makeElement("h2", "", "Návod"));
  const steps = makeElement("ol", "steps");
  for (const step of guide.steps) steps.append(makeElement("li", "", step));
  stepsSection.append(steps);
  host.append(stepsSection);

  const codeSection = makeElement("section", "guide-section");
  codeSection.append(makeElement("h2", "", "Kód ke zkopírování"));
  codeSection.append(makeElement("p", "project-description", "Každý blok můžeš zkopírovat nebo stáhnout jako samostatný soubor."));
  for (const block of guide.codeBlocks) codeSection.append(addGuideCodeBlock(block));
  host.append(codeSection);

  const links = makeElement("div", "guide-links");
  if (item.post) links.append(makeLink("Původní příspěvek na Facebooku", item.post));
  for (const [label, href] of item.links || []) {
    if (href !== item.post) links.append(makeLink(label, href));
  }
  if (links.childElementCount) {
    const sourceSection = makeElement("section", "guide-section");
    sourceSection.append(makeElement("h2", "", "Původní příspěvek a soubory"), links);
    host.append(sourceSection);
  }
}

const page = document.body.dataset.page;
if (page === "home") renderHome();
if (page === "section") renderSection();
if (page === "guide") renderGuide();
