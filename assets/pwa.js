const updateButton = document.querySelector("#update-app");
const status = document.querySelector("#pwa-status");
let registration;
let reloadAfterControllerChange = false;

function showStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

function showAvailableUpdate() {
  if (!registration?.waiting || !navigator.serviceWorker.controller) return;
  updateButton.hidden = false;
  updateButton.disabled = false;
  updateButton.setAttribute("aria-label", "Je dostupná nová verze Pipap. Aktualizovat.");
  showStatus("Je připravená nová verze Pipap. Aktualizuj ji tlačítkem v záhlaví.");
}

async function checkForUpdate() {
  if (!registration) return;
  try {
    await registration.update();
    showAvailableUpdate();
  } catch (error) {
    showStatus("Aktualizaci se nepodařilo ověřit. Zkontroluj připojení.");
    console.error("PWA update check failed", error);
  }
}

updateButton.addEventListener("click", () => {
  const waitingWorker = registration?.waiting;
  if (!waitingWorker) {
    window.location.reload();
    return;
  }

  try {
    updateButton.disabled = true;
    reloadAfterControllerChange = true;
    showStatus("Instaluji aktualizaci…");
    waitingWorker.postMessage({ type: "ACTIVATE_NOW" });
  } catch (error) {
    updateButton.disabled = false;
    reloadAfterControllerChange = false;
    showStatus("Aktualizaci se nepodařilo spustit. Zkus stránku obnovit.");
    console.error("PWA activation failed", error);
  }
});

navigator.serviceWorker?.addEventListener("controllerchange", () => {
  if (!reloadAfterControllerChange) return;
  reloadAfterControllerChange = false;
  window.location.reload();
});

if ("serviceWorker" in navigator) {
  try {
    const serviceWorkerUrl = new URL("../sw.js", import.meta.url);
    const scope = new URL("../", import.meta.url).pathname;
    registration = await navigator.serviceWorker.register(serviceWorkerUrl, {
      scope,
      updateViaCache: "none"
    });

    registration.addEventListener("updatefound", () => {
      const installingWorker = registration.installing;
      installingWorker?.addEventListener("statechange", () => {
        if (installingWorker.state === "installed") showAvailableUpdate();
      });
    });
    showAvailableUpdate();
    await checkForUpdate();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) void checkForUpdate();
    });
    window.setInterval(() => void checkForUpdate(), 30 * 60 * 1000);
  } catch (error) {
    showStatus("Offline režim se nepodařilo zapnout. Stránka funguje při připojení k internetu.");
    console.error("Service worker registration failed", error);
  }
} else {
  showStatus("Tento prohlížeč nepodporuje offline režim. Stránka funguje online.");
}
