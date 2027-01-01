// ==UserScript==
// @name         parkrun Launch Returnees
// @description  Lists the parkrunners who were at both a parkrun's launch event and the results you are viewing. A free userscript for parkrun results pages.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/launch-returnees.user.js
// @grant        none
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/*/results/*/
// @match        *://www.parkrun.co.at/*/results/*/
// @match        *://www.parkrun.co.nl/*/results/*/
// @match        *://www.parkrun.co.nz/*/results/*/
// @match        *://www.parkrun.co.za/*/results/*/
// @match        *://www.parkrun.com.au/*/results/*/
// @match        *://www.parkrun.com.de/*/results/*/
// @match        *://www.parkrun.dk/*/results/*/
// @match        *://www.parkrun.fi/*/results/*/
// @match        *://www.parkrun.fr/*/results/*/
// @match        *://www.parkrun.ie/*/results/*/
// @match        *://www.parkrun.it/*/results/*/
// @match        *://www.parkrun.jp/*/results/*/
// @match        *://www.parkrun.lt/*/results/*/
// @match        *://www.parkrun.my/*/results/*/
// @match        *://www.parkrun.no/*/results/*/
// @match        *://www.parkrun.org.uk/*/results/*/
// @match        *://www.parkrun.pl/*/results/*/
// @match        *://www.parkrun.se/*/results/*/
// @match        *://www.parkrun.sg/*/results/*/
// @match        *://www.parkrun.us/*/results/*/
// @namespace    http://tampermonkey.net/
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/launch-returnees.user.js
// @version      1.2.6
// ==/UserScript==
// DO NOT EDIT - generated from src/ by scripts/build-scripts.js

(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // lib/panel-host.js
  var require_panel_host = __commonJS({
    "lib/panel-host.js"(exports, module) {
      var HOST_ID = "parkrun-panel-host";
      var HOUSE_BACKGROUND = "#2b223d";
      var HOUSE_ACCENT = "#FFA300";
      var HOUSE_TEXT = "#e0e0e0";
      function findInsertionPoint() {
        const heading = document.querySelector("h2");
        if (!heading) {
          return null;
        }
        let sibling = heading.nextElementSibling;
        while (sibling) {
          if (sibling.tagName === "H3") {
            return sibling;
          }
          sibling = sibling.nextElementSibling;
        }
        return heading;
      }
      function findResultsInsertionPoint() {
        return document.querySelector(".Results-header .statistics-card-grid") || document.querySelector(".Results-header h3") || document.querySelector("h1");
      }
      function findEventHistoryInsertionPoint() {
        return document.querySelector(".Results-header h1") || document.querySelector("h1") || document.querySelector("h1, h2, h3");
      }
      function isSingleEventResultsPath(pathname) {
        return /\/results\/(?:\d{4}-\d{2}-\d{2}|\d+)\/?$/.test(pathname);
      }
      function isEventHistoryPath(pathname) {
        return /\/results\/eventhistory\/?$/.test(pathname);
      }
      function attachPanel(element, { id, label, insertionPoint, storageKey }) {
        if (!element || !insertionPoint || !insertionPoint.parentNode) {
          return;
        }
        element.id = id;
        element.dataset.parkrunPanel = id;
        element.dataset.parkrunPanelLabel = label;
        element.dataset.parkrunPanelStorage = storageKey;
        if (!element.parentNode) {
          insertionPoint.parentNode.insertBefore(element, insertionPoint.nextSibling);
        }
        refreshPanelHost(insertionPoint, storageKey);
      }
      function refreshPanelHost(insertionPoint, storageKey) {
        const panels = markedPanels(storageKey);
        if (!panels.length) {
          return;
        }
        const host = ensureHost(insertionPoint, storageKey);
        panels.forEach((panel) => host.appendChild(panel));
        host.style.maxWidth = widestMaxWidth(panels);
        renderHost(host, panels, storageKey);
      }
      function markedPanels(storageKey) {
        return [...document.querySelectorAll("[data-parkrun-panel]")].filter((panel) => panel.dataset.parkrunPanelStorage === storageKey).sort(
          (left, right) => left.dataset.parkrunPanelLabel.localeCompare(right.dataset.parkrunPanelLabel, void 0, {
            sensitivity: "base"
          })
        );
      }
      function ensureHost(insertionPoint, storageKey) {
        const existing = document.getElementById(HOST_ID);
        if (existing) {
          return existing;
        }
        const host = document.createElement("div");
        host.id = HOST_ID;
        host.dataset.parkrunPanelStorage = storageKey;
        host.style.width = "100%";
        host.style.marginLeft = "auto";
        host.style.marginRight = "auto";
        insertionPoint.parentNode.insertBefore(host, insertionPoint.nextSibling);
        return host;
      }
      function widestMaxWidth(panels) {
        const widths = panels.map((panel) => panel.style.maxWidth).filter((value) => value.endsWith("px")).map((value) => Number.parseInt(value, 10));
        return widths.length ? `${Math.max(...widths)}px` : "none";
      }
      function renderHost(host, panels, storageKey) {
        const selectedId = selectedPanelId(panels, storageKey);
        syncTabList(host, panels, selectedId, storageKey);
        panels.forEach((panel) => {
          const selected = panel.id === selectedId;
          setPanelVisible(panel, selected);
          if (panels.length > 1) {
            panel.setAttribute("role", "tabpanel");
            panel.setAttribute("aria-labelledby", `${panel.id}-tab`);
          } else {
            panel.removeAttribute("role");
            panel.removeAttribute("aria-labelledby");
          }
          if (selected) {
            showPanel(panel);
          }
        });
      }
      function syncTabList(host, panels, selectedId, storageKey) {
        const existing = host.querySelector('[role="tablist"]');
        const currentIds = existing ? [...existing.querySelectorAll('[role="tab"]')].map((tab) => tab.getAttribute("aria-controls")) : [];
        const nextIds = panels.map((panel) => panel.id);
        const sameTabs = panels.length > 1 && currentIds.length === nextIds.length && currentIds.every((id, index) => id === nextIds[index]);
        if (panels.length < 2) {
          existing == null ? void 0 : existing.remove();
          return;
        }
        if (!sameTabs) {
          existing == null ? void 0 : existing.remove();
          host.insertBefore(createTabList(panels, selectedId, storageKey), host.firstChild);
          return;
        }
        [...existing.querySelectorAll('[role="tab"]')].forEach((tab) => {
          const selected = tab.getAttribute("aria-controls") === selectedId;
          tab.setAttribute("aria-selected", selected ? "true" : "false");
          tab.tabIndex = selected ? 0 : -1;
          styleTab(tab, selected);
        });
      }
      function selectedPanelId(panels, storageKey) {
        const storedId = localStorage.getItem(storageKey);
        return panels.some((panel) => panel.id === storedId) ? storedId : panels[0].id;
      }
      function createTabList(panels, selectedId, storageKey) {
        const tabList = document.createElement("div");
        tabList.setAttribute("role", "tablist");
        tabList.setAttribute("aria-label", "Installed parkrun panels");
        tabList.style.display = "flex";
        tabList.style.flexWrap = "wrap";
        tabList.style.gap = "8px";
        tabList.style.justifyContent = "center";
        tabList.style.margin = "12px auto";
        panels.forEach((panel) => {
          tabList.appendChild(createTab(panel, panel.id === selectedId, panels, storageKey));
        });
        tabList.addEventListener("keydown", (event) => {
          onTabKey(event, tabList, panels, storageKey);
        });
        return tabList;
      }
      function createTab(panel, selected, panels, storageKey) {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.id = `${panel.id}-tab`;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.tabIndex = selected ? 0 : -1;
        tab.textContent = panel.dataset.parkrunPanelLabel;
        styleTab(tab, selected);
        tab.addEventListener("click", () => {
          var _a;
          selectPanel(panels, panel.id, storageKey);
          (_a = document.getElementById(tab.id)) == null ? void 0 : _a.focus();
        });
        tab.addEventListener("focus", () => {
          tab.style.outline = `2px solid ${HOUSE_ACCENT}`;
          tab.style.outlineOffset = "2px";
        });
        tab.addEventListener("blur", () => {
          tab.style.outline = "none";
        });
        return tab;
      }
      function styleTab(tab, selected) {
        tab.style.backgroundColor = selected ? HOUSE_ACCENT : HOUSE_BACKGROUND;
        tab.style.color = selected ? HOUSE_BACKGROUND : HOUSE_TEXT;
        tab.style.border = `1px solid ${HOUSE_ACCENT}`;
        tab.style.borderRadius = "4px";
        tab.style.padding = "6px 12px";
        tab.style.cursor = "pointer";
        tab.style.fontWeight = "bold";
      }
      function onTabKey(event, tabList, panels, storageKey) {
        var _a;
        const tabs = [...tabList.querySelectorAll('[role="tab"]')];
        const currentIndex = tabs.indexOf(event.target);
        if (currentIndex < 0) {
          return;
        }
        const nextIndex = nextTabIndex(event.key, currentIndex, tabs.length);
        if (nextIndex === null) {
          return;
        }
        event.preventDefault();
        selectPanel(panels, panels[nextIndex].id, storageKey);
        (_a = document.getElementById(`${panels[nextIndex].id}-tab`)) == null ? void 0 : _a.focus();
      }
      function nextTabIndex(key, currentIndex, count) {
        if (key === "ArrowRight") {
          return (currentIndex + 1) % count;
        }
        if (key === "ArrowLeft") {
          return (currentIndex - 1 + count) % count;
        }
        if (key === "Home") {
          return 0;
        }
        if (key === "End") {
          return count - 1;
        }
        return null;
      }
      function selectPanel(panels, panelId, storageKey) {
        localStorage.setItem(storageKey, panelId);
        const host = document.getElementById(HOST_ID);
        if (host) {
          renderHost(host, panels, storageKey);
        }
      }
      function setPanelVisible(panel, visible) {
        if (visible) {
          panel.hidden = false;
          panel.removeAttribute("aria-hidden");
          panel.style.display = panel.dataset.parkrunPanelDisplay || "";
          return;
        }
        if (!Object.prototype.hasOwnProperty.call(panel.dataset, "parkrunPanelDisplay")) {
          panel.dataset.parkrunPanelDisplay = panel.style.display;
        }
        panel.hidden = true;
        panel.setAttribute("aria-hidden", "true");
        panel.style.display = "none";
      }
      function showPanel(panel) {
        panel.querySelectorAll("canvas").forEach((canvas) => {
          var _a, _b;
          const chart = (_b = (_a = window.Chart) == null ? void 0 : _a.getChart) == null ? void 0 : _b.call(_a, canvas);
          chart == null ? void 0 : chart.resize();
          chart == null ? void 0 : chart.update("none");
        });
        panel.dispatchEvent(new Event("parkrun-panel-shown"));
      }
      module.exports = {
        attachPanel,
        findEventHistoryInsertionPoint,
        findInsertionPoint,
        findResultsInsertionPoint,
        isEventHistoryPath,
        isSingleEventResultsPath
      };
    }
  });

  // src/launch-returnees.user.js
  var require_launch_returnees_user = __commonJS({
    "src/launch-returnees.user.js"(exports, module) {
      (async function() {
        "use strict";
        const {
          attachPanel,
          findResultsInsertionPoint,
          isSingleEventResultsPath
        } = require_panel_host();
        if (document.getElementById("parkrun-launch-returnees")) {
          return;
        }
        const STYLES = {
          backgroundColor: "#2b223d",
          headerColor: "#FFA300",
          textColor: "#EEE",
          linkColor: "#53BA9D"
        };
        const CACHE_TTL_MS = 24 * 60 * 60 * 1e3;
        function extractCurrentPageParticipants() {
          const links = document.querySelectorAll('a[href*="/parkrunner/"]');
          const participants = /* @__PURE__ */ new Map();
          for (let i = 0; i < links.length; i++) {
            const match = links[i].href.match(/\/parkrunner\/(\d+)/);
            if (match) {
              participants.set(match[1], links[i].textContent.trim());
            }
          }
          return participants;
        }
        async function fetchEventParticipants(url) {
          const cacheKey = `parkrun-launch-returnees-${url}`;
          try {
            const cachedData = localStorage.getItem(cacheKey);
            if (cachedData) {
              const { data, timestamp } = JSON.parse(cachedData);
              const isFresh = Date.now() - timestamp < CACHE_TTL_MS;
              if (isFresh) {
                return new Map(data);
              }
            }
            const response = await fetch(url);
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, "text/html");
            const links = doc.querySelectorAll('a[href*="/parkrunner/"]');
            const participants = /* @__PURE__ */ new Map();
            for (let i = 0; i < links.length; i++) {
              const match = links[i].href.match(/\/parkrunner\/(\d+)/);
              if (match) {
                participants.set(match[1], links[i].textContent.trim());
              }
            }
            const cacheData = {
              data: Array.from(participants.entries()),
              // Convert Map to array for serialization
              timestamp: Date.now()
            };
            localStorage.setItem(cacheKey, JSON.stringify(cacheData));
            return participants;
          } catch (error) {
            console.error("Error fetching or parsing:", url, error);
            return /* @__PURE__ */ new Map();
          }
        }
        function placeReturneesPanel(element) {
          attachPanel(element, {
            id: "parkrun-launch-returnees",
            label: "Launch Returnees",
            insertionPoint: findResultsInsertionPoint(),
            storageKey: "parkrun-results-selected-panel"
          });
        }
        function createHeader(text) {
          const heading = document.createElement("h3");
          heading.textContent = text;
          heading.style.textAlign = "center";
          heading.style.marginBottom = "15px";
          heading.style.color = STYLES.headerColor;
          return heading;
        }
        function createNoReturneesMessage(message) {
          const messageElement = document.createElement("p");
          messageElement.textContent = message;
          messageElement.style.textAlign = "center";
          messageElement.style.fontWeight = "bold";
          return messageElement;
        }
        function createReturneeListItem(id, currentParticipants, launchParticipants, origin) {
          const li = document.createElement("li");
          const link = document.createElement("a");
          link.href = `${origin}/parkrunner/${id}/`;
          link.target = "_blank";
          const name = currentParticipants.get(id) || launchParticipants.get(id) || `Unknown parkrunner`;
          link.textContent = `${name} (A${id})`;
          link.style.color = STYLES.linkColor;
          link.style.textDecoration = "none";
          li.appendChild(link);
          return li;
        }
        function createReturneesList(returnees, currentParticipants, launchParticipants, origin) {
          const listContainer = document.createElement("div");
          listContainer.style.maxHeight = "400px";
          listContainer.style.overflow = "auto";
          const list = document.createElement("ul");
          list.style.listStyleType = "none";
          list.style.padding = "0";
          list.style.margin = "0";
          list.style.textAlign = "center";
          returnees.forEach((id) => {
            const listItem = createReturneeListItem(id, currentParticipants, launchParticipants, origin);
            list.appendChild(listItem);
          });
          listContainer.appendChild(list);
          return listContainer;
        }
        function createContainer() {
          const container = document.createElement("div");
          container.id = "parkrun-launch-returnees";
          container.style.width = "100%";
          container.style.maxWidth = "800px";
          container.style.margin = "20px auto";
          container.style.padding = "15px";
          container.style.backgroundColor = STYLES.backgroundColor;
          container.style.borderRadius = "8px";
          container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
          container.style.color = STYLES.textColor;
          return container;
        }
        function displayReturnees(returnees, currentParticipants, launchParticipants, origin) {
          const container = createContainer();
          const heading = createHeader("Participants Who Attended the Launch Event");
          container.appendChild(heading);
          if (returnees.length === 0) {
            const message = createNoReturneesMessage(
              "No attendees from the launch event were present at the latest event."
            );
            container.appendChild(message);
          } else {
            const list = createReturneesList(returnees, currentParticipants, launchParticipants, origin);
            container.appendChild(list);
          }
          placeReturneesPanel(container);
        }
        function isLaunchEvent(doc) {
          const dateSpan = doc.querySelector("h3 span.format-date");
          const heading = dateSpan == null ? void 0 : dateSpan.closest("h3");
          if (!heading) {
            return false;
          }
          const spans = heading.querySelectorAll("span");
          const lastSpan = spans[spans.length - 1];
          return (lastSpan == null ? void 0 : lastSpan.textContent.trim()) === "#1";
        }
        async function init(overrides = {}) {
          var _a, _b;
          const pathname = (_a = overrides.pathname) != null ? _a : window.location.pathname;
          if (!isSingleEventResultsPath(pathname)) {
            return;
          }
          if (isLaunchEvent(document)) {
            return;
          }
          const origin = (_b = overrides.origin) != null ? _b : window.location.origin;
          const locationMatch = pathname.match(/\/([^/]+)\/results\/(?:\d{4}-\d{2}-\d{2}|\d+)/);
          const location = locationMatch[1];
          const launchEventUrl = `${origin}/${location}/results/1/`;
          const currentParticipants = extractCurrentPageParticipants();
          const launchParticipants = await fetchEventParticipants(launchEventUrl);
          const returnees = [...currentParticipants.keys()].filter((id) => launchParticipants.has(id));
          displayReturnees(returnees, currentParticipants, launchParticipants, origin);
        }
        if (typeof module !== "undefined" && module.exports && typeof globalThis !== "undefined" && globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
          module.exports = {
            extractCurrentPageParticipants,
            fetchEventParticipants,
            displayReturnees,
            isLaunchEvent,
            init
          };
        } else {
          init();
        }
      })();
    }
  });
  require_launch_returnees_user();
})();
