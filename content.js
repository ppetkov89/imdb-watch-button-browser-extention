(function () {
  "use strict";

  const BUTTON_ID = "playimdb-watch-button";
  const BUTTON_ROW_ID = "playimdb-watch-button-row";
  const PLAYIMDB_BASE_URL = "https://www.playimdb.com/title/";
  const TITLE_PATH_RE = /^\/title\/(tt\d+)(?:\/|$)/;

  let lastProcessedUrl = "";
  let debounceTimer = 0;

  function getImdbTitleId() {
    const match = window.location.pathname.match(TITLE_PATH_RE);
    return match ? match[1] : null;
  }

  function removeExistingButton() {
    document.getElementById(BUTTON_ROW_ID)?.remove();
    document.getElementById(BUTTON_ID)?.remove();
  }

  function createButton(imdbId) {
    const button = document.createElement("a");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const iconPath = document.createElementNS("http://www.w3.org/2000/svg", "path");

    button.id = BUTTON_ID;
    button.className = "playimdb-watch-button";
    button.href = `${PLAYIMDB_BASE_URL}${imdbId}/`;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
    button.title = "Watch on PlayIMDb";
    button.setAttribute("aria-label", `Watch ${imdbId} on PlayIMDb`);

    icon.classList.add("playimdb-watch-button__icon");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");

    iconPath.setAttribute("d", "M8 5.2v13.6L18.6 12 8 5.2z");
    icon.appendChild(iconPath);
    button.appendChild(icon);

    return button;
  }

  function findTitleHeader() {
    const selectors = [
      "[data-testid='hero__primary-text']",
      "h1[data-testid='hero__pageTitle']",
      "h1"
    ];

    for (const selector of selectors) {
      const node = document.querySelector(selector);
      if (node) {
        return node;
      }
    }

    return null;
  }

  function findFallbackContainer() {
    return (
      document.querySelector("main") ||
      document.querySelector("[role='main']") ||
      document.body
    );
  }

  function insertButton(button) {
    const titleHeader = findTitleHeader();

    if (titleHeader) {
      titleHeader.classList.add("playimdb-title-with-button");
      titleHeader.appendChild(button);
      return true;
    }

    const fallbackContainer = findFallbackContainer();
    if (!fallbackContainer) {
      return false;
    }

    const row = document.createElement("div");
    row.id = BUTTON_ROW_ID;
    row.className = "playimdb-watch-button-row playimdb-watch-button-row--fallback";
    row.appendChild(button);
    fallbackContainer.insertAdjacentElement("afterbegin", row);
    return true;
  }

  function syncButton() {
    const currentUrl = window.location.href;
    const imdbId = getImdbTitleId();

    if (!imdbId) {
      lastProcessedUrl = currentUrl;
      removeExistingButton();
      return;
    }

    const existingButton = document.getElementById(BUTTON_ID);
    const expectedHref = `${PLAYIMDB_BASE_URL}${imdbId}/`;
    if (existingButton && existingButton.href === expectedHref) {
      lastProcessedUrl = currentUrl;
      return;
    }

    removeExistingButton();

    if (insertButton(createButton(imdbId))) {
      lastProcessedUrl = currentUrl;
    }
  }

  function scheduleSync() {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(syncButton, 100);
  }

  function patchHistoryMethod(methodName) {
    const original = window.history[methodName];
    window.history[methodName] = function patchedHistoryMethod() {
      const result = original.apply(this, arguments);
      window.dispatchEvent(new Event("playimdb:navigation"));
      return result;
    };
  }

  patchHistoryMethod("pushState");
  patchHistoryMethod("replaceState");

  window.addEventListener("popstate", scheduleSync);
  window.addEventListener("playimdb:navigation", scheduleSync);

  const observer = new MutationObserver(() => {
    if (window.location.href !== lastProcessedUrl || !document.getElementById(BUTTON_ID)) {
      scheduleSync();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  syncButton();
})();
