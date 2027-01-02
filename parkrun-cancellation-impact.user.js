// ==UserScript==
// @name         parkrun Cancellation Impact
// @description  Analyses the impact of cancelled parkrun events on nearby alternatives within about 50 km, with a map and table. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-cancellation-impact.user.js
// @grant        GM_xmlhttpRequest
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/*/results/eventhistory/*
// @match        *://www.parkrun.co.at/*/results/eventhistory/*
// @match        *://www.parkrun.co.nl/*/results/eventhistory/*
// @match        *://www.parkrun.co.nz/*/results/eventhistory/*
// @match        *://www.parkrun.co.za/*/results/eventhistory/*
// @match        *://www.parkrun.com.au/*/results/eventhistory/*
// @match        *://www.parkrun.com.de/*/results/eventhistory/*
// @match        *://www.parkrun.dk/*/results/eventhistory/*
// @match        *://www.parkrun.fi/*/results/eventhistory/*
// @match        *://www.parkrun.fr/*/results/eventhistory/*
// @match        *://www.parkrun.ie/*/results/eventhistory/*
// @match        *://www.parkrun.it/*/results/eventhistory/*
// @match        *://www.parkrun.jp/*/results/eventhistory/*
// @match        *://www.parkrun.lt/*/results/eventhistory/*
// @match        *://www.parkrun.my/*/results/eventhistory/*
// @match        *://www.parkrun.no/*/results/eventhistory/*
// @match        *://www.parkrun.org.uk/*/results/eventhistory/*
// @match        *://www.parkrun.pl/*/results/eventhistory/*
// @match        *://www.parkrun.se/*/results/eventhistory/*
// @match        *://www.parkrun.sg/*/results/eventhistory/*
// @match        *://www.parkrun.us/*/results/eventhistory/*
// @namespace    http://tampermonkey.net/
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-cancellation-impact.user.js
// @require      https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js
// @require      https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js
// @version      0.4.1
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

  // src/parkrun-cancellation-impact.user.js
  var require_parkrun_cancellation_impact_user = __commonJS({
    "src/parkrun-cancellation-impact.user.js"(exports, module) {
      var { attachPanel, findEventHistoryInsertionPoint } = require_panel_host();
      var BASELINE_EVENTS = 12;
      var GAP_THRESHOLD_DAYS = 7;
      function calculateBaseline(data) {
        if (data.dates.length === 0) {
          return {
            avgFinishers: 0,
            avgVolunteers: 0,
            totalEvents: 0,
            minFinishers: 0,
            maxFinishers: 0,
            minVolunteers: 0,
            maxVolunteers: 0
          };
        }
        const avgFinishers = Math.round(data.finishers.reduce((a, b) => a + b, 0) / data.dates.length);
        const avgVolunteers = Math.round(data.volunteers.reduce((a, b) => a + b, 0) / data.dates.length);
        return {
          avgFinishers,
          avgVolunteers,
          totalEvents: data.dates.length,
          minFinishers: Math.min(...data.finishers),
          maxFinishers: Math.max(...data.finishers),
          minVolunteers: Math.min(...data.volunteers),
          maxVolunteers: Math.max(...data.volunteers)
        };
      }
      function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
      }
      function calculateBearing(lat1, lon1, lat2, lon2) {
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const lat1r = lat1 * Math.PI / 180;
        const lat2r = lat2 * Math.PI / 180;
        const y = Math.sin(dLon) * Math.cos(lat2r);
        const x = Math.cos(lat1r) * Math.sin(lat2r) - Math.sin(lat1r) * Math.cos(lat2r) * Math.cos(dLon);
        let bearing = Math.atan2(y, x) * 180 / Math.PI;
        if (bearing < 0) bearing += 360;
        return bearing;
      }
      function detectAllEventGaps(historyData, referenceDate) {
        const dates = historyData.rawDates.map((d) => parseDateString(d));
        if (dates.length < 1) {
          return [];
        }
        const gaps = [];
        const sortedDates = [...dates].sort((a, b) => a.getTime() - b.getTime());
        for (let i = 1; i < sortedDates.length; i++) {
          const prevDate = sortedDates[i - 1];
          const currDate = sortedDates[i];
          const daysDiff = (currDate - prevDate) / (1e3 * 60 * 60 * 24);
          if (daysDiff > GAP_THRESHOLD_DAYS) {
            gaps.push({
              gapStartDate: prevDate,
              gapEndDate: currDate,
              daysDiff,
              eventsBefore: i,
              eventsAfter: sortedDates.length - i
            });
          }
        }
        if (referenceDate && sortedDates.length >= 1) {
          const lastDate = sortedDates[sortedDates.length - 1];
          const refStr = toLocalDateString(referenceDate);
          const refDate = parseDateString(refStr);
          const daysDiff = (refDate - lastDate) / (1e3 * 60 * 60 * 24);
          if (daysDiff >= GAP_THRESHOLD_DAYS) {
            gaps.push({
              gapStartDate: lastDate,
              gapEndDate: refDate,
              gapEndDateStr: refStr,
              daysDiff,
              eventsBefore: dates.length,
              eventsAfter: 0
            });
          }
        }
        return gaps;
      }
      function detectEventGap(historyData, referenceDate) {
        const dates = historyData.rawDates.map((d) => parseDateString(d));
        if (dates.length < 1) {
          return null;
        }
        const lastDate = new Date(Math.max(...dates.map((d) => d.getTime())));
        if (referenceDate) {
          const refStr = toLocalDateString(referenceDate);
          const refDate = parseDateString(refStr);
          const daysDiff = (refDate - lastDate) / (1e3 * 60 * 60 * 24);
          if (daysDiff >= GAP_THRESHOLD_DAYS) {
            return {
              gapStartDate: lastDate,
              gapEndDate: refDate,
              gapEndDateStr: refStr,
              daysDiff,
              eventsBefore: dates.length,
              eventsAfter: 0
            };
          }
        }
        const gaps = [];
        for (let i = 1; i < dates.length; i++) {
          const prevDate = dates[i - 1];
          const currDate = dates[i];
          const daysDiff = (currDate - prevDate) / (1e3 * 60 * 60 * 24);
          if (daysDiff > GAP_THRESHOLD_DAYS) {
            gaps.push({
              gapStartDate: prevDate,
              gapEndDate: currDate,
              daysDiff,
              eventsBefore: i,
              eventsAfter: dates.length - i
            });
          }
        }
        if (gaps.length > 0) {
          return gaps[gaps.length - 1];
        }
        return null;
      }
      function filterEventsByDateRange(historyData, startDate, endDate) {
        const filtered = {
          dates: [],
          finishers: [],
          volunteers: []
        };
        historyData.rawDates.forEach((dateStr, index) => {
          const date = new Date(dateStr);
          if (date >= startDate && date <= endDate) {
            filtered.dates.push(historyData.dates[index]);
            filtered.finishers.push(historyData.finishers[index]);
            filtered.volunteers.push(historyData.volunteers[index]);
          }
        });
        return filtered;
      }
      function getBaselineEventsBefore(historyData, targetDate, n = BASELINE_EVENTS) {
        const targetStr = targetDate.toISOString().split("T")[0];
        const parsedTarget = parseDateString(targetStr);
        const indices = [];
        for (let i = historyData.rawDates.length - 1; i >= 0; i--) {
          const eventDate = parseDateString(historyData.rawDates[i]);
          if (eventDate < parsedTarget) {
            indices.push(i);
            if (indices.length >= n) break;
          }
        }
        indices.reverse();
        const filtered = {
          dates: indices.map((i) => historyData.dates[i]),
          finishers: indices.map((i) => historyData.finishers[i]),
          volunteers: indices.map((i) => historyData.volunteers[i])
        };
        const baseline = calculateBaseline(filtered);
        const window2 = indices.length > 0 ? {
          start: parseDateString(historyData.rawDates[indices[0]]),
          end: parseDateString(historyData.rawDates[indices[indices.length - 1]])
        } : { start: new Date(parsedTarget), end: new Date(parsedTarget) };
        return { filtered, window: window2, baseline };
      }
      function dayOfWeekForDateString(dateStr) {
        const [y, m, d] = dateStr.split("-").map(Number);
        const q = d;
        const month = m < 3 ? m + 12 : m;
        const year = m < 3 ? y - 1 : y;
        const K = year % 100;
        const J = Math.floor(year / 100);
        const h = (q + Math.floor(13 * (month + 1) / 5) + K + Math.floor(K / 4) + Math.floor(J / 4) - 2 * J) % 7;
        return (h + 6) % 7;
      }
      function addDaysToDateString(dateStr, days) {
        const d = parseDateString(dateStr);
        const msPerDay = 24 * 60 * 60 * 1e3;
        const result = new Date(d.getTime() + days * msPerDay);
        return result.toISOString().split("T")[0];
      }
      function getCancellationSaturdays(gapStartDate, gapEndDate) {
        const saturdays = [];
        const startStr = gapStartDate.toISOString().split("T")[0];
        const startDayOfWeek = dayOfWeekForDateString(startStr);
        let daysUntilSaturday = (6 - startDayOfWeek) % 7;
        if (daysUntilSaturday === 0) {
          daysUntilSaturday = 7;
        }
        let currentStr = addDaysToDateString(startStr, daysUntilSaturday);
        let current = parseDateString(currentStr);
        while (current < gapEndDate) {
          saturdays.push(new Date(current));
          currentStr = addDaysToDateString(currentStr, 7);
          current = parseDateString(currentStr);
        }
        return saturdays;
      }
      function getMostRecentCancellationDate(gapInfo, referenceDate = null) {
        if (!gapInfo) return null;
        const refDateStr = referenceDate && gapInfo.gapEndDateStr ? toLocalDateString(referenceDate) : gapInfo.gapEndDateStr;
        if (refDateStr && dayOfWeekForDateString(refDateStr) === 6) {
          const [y, m, d] = refDateStr.split("-").map(Number);
          return new Date(y, m - 1, d);
        }
        const endDate = refDateStr ? parseDateString(refDateStr) : gapInfo.gapEndDate;
        const sats = getCancellationSaturdays(gapInfo.gapStartDate, endDate);
        return sats.length > 0 ? sats[sats.length - 1] : null;
      }
      function parseDateString(dateStr) {
        return /* @__PURE__ */ new Date(`${dateStr}T00:00:00Z`);
      }
      function toLocalDateString(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
      }
      function getNotHeldLabel(historyData, cancellationDate) {
        var _a;
        if (!((_a = historyData == null ? void 0 : historyData.rawDates) == null ? void 0 : _a.length)) return null;
        const launchDate = parseDateString(historyData.rawDates[0]);
        const cancelStr = cancellationDate.toISOString().split("T")[0];
        const cancelDate = parseDateString(cancelStr);
        if (launchDate <= cancelDate) return null;
        return `Launched ${historyData.dates[0]}`;
      }
      function isFinishersMaxUpToEvent(historyData, targetEventNumber, targetFinishers) {
        if (!historyData || !historyData.eventNumbers || historyData.eventNumbers.length === 0) {
          return false;
        }
        const targetIdx = historyData.eventNumbers.indexOf(String(targetEventNumber));
        if (targetIdx === -1) {
          return false;
        }
        const eventFinishersUpToTarget = historyData.finishers.slice(0, targetIdx + 1);
        const maxUpToTarget = Math.max(...eventFinishersUpToTarget);
        return targetFinishers === maxUpToTarget;
      }
      var WAF_TITLE = "JavaScript is disabled";
      function isInvalidHistoryData(data) {
        return !data || data.title === WAF_TITLE;
      }
      var NOTIFY_NEIGHBOURS_HASH = "#notify-neighbours";
      var CONTACT_LINK_SELECTOR = "#footerStats > div > p > a";
      var MAILTO_PREFIX = "mailto:";
      function isNotifyNeighboursRequested(hash) {
        return hash === NOTIFY_NEIGHBOURS_HASH;
      }
      function emailFromMailtoHref(href) {
        if (!href || !href.startsWith(MAILTO_PREFIX)) return null;
        return decodeURIComponent(href.slice(MAILTO_PREFIX.length).split("?")[0]) || null;
      }
      var HUMAN_CHECK_PATTERN = /confirm you are human/i;
      function isBlockedDocument(doc) {
        var _a, _b;
        const heading = (_b = (_a = doc.querySelector("h1")) == null ? void 0 : _a.textContent.trim()) != null ? _b : "";
        return heading === WAF_TITLE || HUMAN_CHECK_PATTERN.test(heading) || HUMAN_CHECK_PATTERN.test(doc.title);
      }
      function parseContactPage(html) {
        var _a;
        const doc = new DOMParser().parseFromString(html, "text/html");
        if (isBlockedDocument(doc)) return { blocked: true, email: null };
        const links = Array.from(doc.querySelectorAll(CONTACT_LINK_SELECTOR));
        const emails = links.map((link) => emailFromMailtoHref(link.getAttribute("href")));
        return { blocked: false, email: (_a = emails.find(Boolean)) != null ? _a : null };
      }
      var CONTACT_EMAIL_DOMAIN = "parkrun.com";
      function guessContactEmail(eventName) {
        return `${eventName.replace(/[^a-z0-9]/gi, "")}@${CONTACT_EMAIL_DOMAIN}`;
      }
      function quoteDisplayName(name) {
        return `"${name.replace(/[\\"]/g, "\\$&")}"`;
      }
      function formatContactEntry({ name, distance, email }) {
        const displayName = quoteDisplayName(`${name} (${Number(distance).toFixed(1)}km)`);
        return `${displayName} <${email != null ? email : "email unavailable"}>`;
      }
      function joinContactEntries(contacts) {
        return contacts.map(formatContactEntry).join("\n");
      }
      function knownAddresses(contacts) {
        return contacts.map((contact) => contact.email).filter(Boolean);
      }
      function joinContactAddresses(contacts) {
        return knownAddresses(contacts).join(", ");
      }
      function buildMailtoLink(addresses) {
        if (addresses.length === 0) return null;
        return `mailto:?bcc=${addresses.map(encodeURIComponent).join(",")}`;
      }
      var CONTACT_CACHE_PREFIX = "parkrun_contact_";
      var CONTACT_RETRY_DELAY_MS = 1e3;
      var CONTACT_FETCH_PAUSE_MS = 100;
      var RETRYABLE_OUTCOMES = /* @__PURE__ */ new Set(["blocked", "failed"]);
      function createContactCache(storage, ttlMs, now = Date.now) {
        const keyFor = (eventName) => `${CONTACT_CACHE_PREFIX}${eventName}`;
        return {
          get(eventName) {
            try {
              const { email, timestamp } = JSON.parse(storage.getItem(keyFor(eventName)));
              return now() - timestamp < ttlMs ? email : null;
            } catch (e) {
              return null;
            }
          },
          set(eventName, email) {
            try {
              storage.setItem(keyFor(eventName), JSON.stringify({ email, timestamp: now() }));
            } catch (error) {
              console.warn(`Failed to cache contact for ${eventName}:`, error);
            }
          },
          clear() {
            const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
            const contactKeys = keys.filter((key) => key.startsWith(CONTACT_CACHE_PREFIX));
            contactKeys.forEach((key) => storage.removeItem(key));
            return contactKeys.length;
          }
        };
      }
      async function fetchContactPage(url, fetchFn) {
        const response = await fetchFn(url);
        const html = await response.text();
        if (!response.ok && !parseContactPage(html).blocked) {
          throw new Error(`HTTP ${response.status}`);
        }
        return html;
      }
      async function attemptContactFetch(url, fetchPage) {
        try {
          const { blocked, email } = parseContactPage(await fetchPage(url));
          if (blocked) return { outcome: "blocked" };
          return email ? { outcome: "found", email } : { outcome: "missing" };
        } catch (error) {
          console.error(`Failed to fetch ${url}:`, error);
          return { outcome: "failed" };
        }
      }
      function contactFromAttempt(attempt, { eventName, cache }) {
        if (attempt.outcome === "found") {
          cache.set(eventName, attempt.email);
          return { email: attempt.email, source: "scraped" };
        }
        if (attempt.outcome === "blocked") {
          return { email: guessContactEmail(eventName), source: "guessed" };
        }
        return { email: null, source: "unavailable" };
      }
      async function resolveNeighbourContact({ eventName, origin, fetchPage, cache, wait }) {
        const cachedEmail = cache.get(eventName);
        if (cachedEmail) return { email: cachedEmail, source: "scraped" };
        const url = `${origin}/${eventName}/results/eventhistory/`;
        let attempt = await attemptContactFetch(url, fetchPage);
        if (RETRYABLE_OUTCOMES.has(attempt.outcome)) {
          await wait(CONTACT_RETRY_DELAY_MS);
          attempt = await attemptContactFetch(url, fetchPage);
        }
        return contactFromAttempt(attempt, { eventName, cache });
      }
      var PLURAL_RULES = new Intl.PluralRules("en-AU");
      function pluralise(count, singular, plural) {
        return `${count} ${PLURAL_RULES.select(count) === "one" ? singular : plural}`;
      }
      function countBySource(contacts, source) {
        return contacts.filter((contact) => contact.source === source).length;
      }
      function describeContactOutcome(contacts, total, stopped) {
        const found = countBySource(contacts, "scraped");
        const guessed = countBySource(contacts, "guessed");
        const unavailable = countBySource(contacts, "unavailable");
        const tally = `${pluralise(found, "email", "emails")} found, ${guessed} guessed, ${unavailable} unavailable`;
        const heading = stopped ? `Partial list (stopped at ${contacts.length} of ${total} neighbours)` : pluralise(contacts.length, "neighbour", "neighbours");
        return `${heading}: ${tally}`;
      }
      function styleContactButton(button, styles, enabled) {
        button.style.padding = "8px 14px";
        button.style.marginRight = "8px";
        button.style.border = "none";
        button.style.borderRadius = "4px";
        button.style.fontSize = "14px";
        button.style.fontWeight = "600";
        button.style.textDecoration = "none";
        button.style.display = "inline-block";
        button.style.color = "#1c1b2a";
        button.style.backgroundColor = enabled ? styles.lineColor : styles.gridColor;
        button.style.cursor = enabled ? "pointer" : "not-allowed";
      }
      function createContactButton(doc, styles, label, enabled) {
        const button = doc.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.disabled = !enabled;
        styleContactButton(button, styles, enabled);
        return button;
      }
      function setContactButtonEnabled(button, styles, enabled) {
        button.disabled = !enabled;
        styleContactButton(button, styles, enabled);
      }
      function createComposeLink(doc, styles) {
        const link = doc.createElement("a");
        link.textContent = "Compose email (Bcc)";
        link.setAttribute("aria-disabled", "true");
        styleContactButton(link, styles, false);
        return link;
      }
      function enableComposeLink(link, styles, addresses) {
        const href = buildMailtoLink(addresses);
        if (!href) return;
        link.setAttribute("href", href);
        link.removeAttribute("aria-disabled");
        styleContactButton(link, styles, true);
      }
      var CONTACT_SOURCE_KEY = [
        { source: "scraped", label: "Read from the event's page" },
        {
          source: "guessed",
          label: "Guessed from the event's web address name (parkrun blocked its page)"
        },
        { source: "unavailable", label: "No address found" }
      ];
      function contactSourceColour(source, styles) {
        const colours = {
          scraped: styles.successColor,
          guessed: styles.barColor,
          unavailable: styles.alertColor
        };
        return colours[source];
      }
      function createContactKey(doc, styles) {
        const key = doc.createElement("div");
        key.setAttribute("role", "group");
        key.setAttribute("aria-label", "Key");
        key.style.cssText = "display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0;font-size:13px;";
        CONTACT_SOURCE_KEY.forEach(({ source, label }) => {
          const entry = doc.createElement("span");
          entry.dataset.source = source;
          entry.style.color = styles.subtleTextColor;
          const swatch = doc.createElement("span");
          swatch.setAttribute("aria-hidden", "true");
          swatch.style.cssText = `display:inline-block;width:12px;height:12px;margin-right:6px;border-radius:2px;vertical-align:middle;background-color:${contactSourceColour(source, styles)};`;
          entry.appendChild(swatch);
          entry.appendChild(doc.createTextNode(label));
          key.appendChild(entry);
        });
        return key;
      }
      function contactEntryItem(doc, styles, contact, pageUrlFor) {
        const colour = contactSourceColour(contact.source, styles);
        const item = doc.createElement("li");
        item.dataset.source = contact.source;
        item.style.cssText = `margin:4px 0;padding:2px 8px;border-left:4px solid ${colour};background-color:${colour}22;`;
        item.appendChild(doc.createTextNode(formatContactEntry(contact)));
        if (contact.source === "guessed") {
          item.appendChild(doc.createTextNode(" (guessed: parkrun blocked its page)"));
        }
        if (contact.source === "unavailable") {
          const link = doc.createElement("a");
          link.href = pageUrlFor(contact);
          link.textContent = "check its page";
          link.style.color = styles.lineColor;
          item.appendChild(doc.createTextNode(" ("));
          item.appendChild(link);
          item.appendChild(doc.createTextNode(")"));
        }
        return item;
      }
      function createContactPanel({ doc, styles, pageUrlFor, copyText, onStop, onClearCache }) {
        const element = doc.createElement("div");
        element.className = "parkrun-notify-neighbours";
        element.style.cssText = `width:100%;max-width:1200px;margin:20px auto;padding:20px;box-sizing:border-box;text-align:left;border-radius:8px;background-color:${styles.backgroundColor};color:${styles.textColor};`;
        const heading = doc.createElement("h3");
        heading.textContent = "Neighbouring parkruns to notify";
        heading.style.color = styles.barColor;
        element.appendChild(heading);
        const status = doc.createElement("p");
        status.setAttribute("role", "status");
        status.style.color = styles.subtleTextColor;
        element.appendChild(status);
        const controls = doc.createElement("div");
        const stopButton = createContactButton(doc, styles, "Stop", true);
        const copyListButton = createContactButton(doc, styles, "Copy list", false);
        const copyAddressesButton = createContactButton(doc, styles, "Copy addresses only", false);
        const composeLink = createComposeLink(doc, styles);
        const clearCacheButton = createContactButton(doc, styles, "Clear cache and recheck", false);
        [stopButton, copyListButton, copyAddressesButton, composeLink, clearCacheButton].forEach(
          (control) => controls.appendChild(control)
        );
        element.appendChild(controls);
        element.appendChild(createContactKey(doc, styles));
        const list = doc.createElement("ul");
        list.style.listStyle = "none";
        list.style.padding = "0";
        list.style.fontFamily = "monospace";
        element.appendChild(list);
        let total = 0;
        const copy = (text, successMessage) => copyText(text).then(
          () => {
            status.textContent = successMessage;
          },
          (error) => {
            console.error("Failed to copy to the clipboard:", error);
            status.textContent = "Could not copy to the clipboard.";
          }
        );
        stopButton.addEventListener("click", onStop);
        clearCacheButton.addEventListener("click", onClearCache);
        return {
          element,
          update(contact, done, expected) {
            total = expected;
            status.textContent = `Checked ${done}/${expected} neighbours (latest: ${contact.name})`;
            list.appendChild(contactEntryItem(doc, styles, contact, pageUrlFor));
          },
          finish(contacts, { stopped }) {
            stopButton.remove();
            status.textContent = describeContactOutcome(contacts, total, stopped);
            const addresses = knownAddresses(contacts);
            setContactButtonEnabled(copyListButton, styles, contacts.length > 0);
            setContactButtonEnabled(copyAddressesButton, styles, addresses.length > 0);
            setContactButtonEnabled(clearCacheButton, styles, true);
            enableComposeLink(composeLink, styles, addresses);
            copyListButton.addEventListener(
              "click",
              () => copy(joinContactEntries(contacts), "Copied the list.")
            );
            copyAddressesButton.addEventListener(
              "click",
              () => copy(
                joinContactAddresses(contacts),
                `Copied ${pluralise(addresses.length, "address", "addresses")}.`
              )
            );
          }
        };
      }
      async function collectNeighbourContacts({ neighbours, resolve, onContact, shouldStop, wait }) {
        const contacts = [];
        for (const neighbour of neighbours) {
          if (shouldStop()) break;
          const { eventname, EventShortName } = neighbour.properties;
          const resolved = await resolve(eventname);
          const contact = {
            eventName: eventname,
            name: EventShortName || eventname,
            distance: neighbour.distance,
            ...resolved
          };
          contacts.push(contact);
          onContact(contact, contacts.length, neighbours.length);
          await wait(CONTACT_FETCH_PAUSE_MS);
        }
        return contacts;
      }
      async function runNeighbourContacts({
        doc,
        styles,
        neighbours,
        origin,
        fetchPage,
        storage,
        ttlMs,
        copyText,
        wait,
        insertPanel
      }) {
        const cache = createContactCache(storage, ttlMs);
        const run = async () => {
          let stopRequested = false;
          const panel = createContactPanel({
            doc,
            styles,
            pageUrlFor: (contact) => `${origin}/${contact.eventName}/results/eventhistory/`,
            copyText,
            onStop: () => {
              stopRequested = true;
            },
            onClearCache: () => {
              panel.element.remove();
              cache.clear();
              run();
            }
          });
          insertPanel(panel.element);
          const contacts = await collectNeighbourContacts({
            neighbours,
            resolve: (eventName) => resolveNeighbourContact({ eventName, origin, fetchPage, cache, wait }),
            onContact: panel.update,
            shouldStop: () => stopRequested,
            wait
          });
          panel.finish(contacts, { stopped: stopRequested && contacts.length < neighbours.length });
          return contacts;
        };
        return run();
      }
      (function() {
        "use strict";
        const STYLES = {
          backgroundColor: "#1c1b2a",
          barColor: "#f59e0b",
          // amber 500
          alertColor: "#ef4444",
          // red 500
          lineColor: "#22d3ee",
          // cyan 400
          textColor: "#f3f4f6",
          subtleTextColor: "#d1d5db",
          gridColor: "rgba(243, 244, 246, 0.18)",
          successColor: "#10b981"
          // emerald 500
        };
        const CACHE_DURATION_MS = 24 * 60 * 60 * 1e3;
        const state = {
          currentEvent: null,
          allParkruns: null,
          gapInfo: null,
          nearbyParkruns: [],
          fetchController: null,
          analysisComplete: false,
          impactData: null,
          currentCancellationIndex: -1,
          cancellationDates: [],
          sortColumn: "distance",
          sortDirection: "asc"
        };
        function placeHistoryPanel(element, id) {
          attachPanel(element, {
            id,
            label: "Cancellation Impact",
            insertionPoint: findEventHistoryInsertionPoint(),
            storageKey: "parkrun-event-history-selected-panel"
          });
        }
        async function fetchAllParkruns() {
          var _a;
          const CACHE_KEY = "parkrun_events_cache";
          try {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) {
              try {
                const { data: data2, timestamp } = JSON.parse(cached);
                const age = Date.now() - timestamp;
                if (age < CACHE_DURATION_MS) {
                  console.log(`Using cached parkrun events (${Math.round(age / 1e3 / 60)} minutes old)`);
                  return data2;
                }
              } catch (parseError) {
                console.log("Cache parse error, fetching fresh data", parseError);
              }
            }
            console.log("Fetching parkrun events from https://images.parkrun.com/events.json");
            const response = await fetch("https://images.parkrun.com/events.json");
            if (!response.ok) {
              console.error("Fetch failed with status:", response.status);
              return [];
            }
            const data = await response.json();
            const features = ((_a = data.events) == null ? void 0 : _a.features) || data.features || [];
            if (!features || features.length === 0) {
              console.error("No features found in response data");
              return [];
            }
            try {
              localStorage.setItem(
                CACHE_KEY,
                JSON.stringify({
                  data: features,
                  timestamp: Date.now()
                })
              );
            } catch (cacheError) {
              console.warn("Failed to cache parkrun events:", cacheError);
            }
            console.log("Successfully loaded", features.length, "parkrun events");
            return features;
          } catch (error) {
            console.error("Failed to fetch parkruns:", error);
            return [];
          }
        }
        function getCurrentEventInfo() {
          const pathParts = window.location.pathname.split("/");
          const eventName = pathParts[1];
          const domain = window.location.hostname;
          return {
            eventName,
            domain,
            url: window.location.origin
          };
        }
        function findNearbyParkruns(currentEvent, allParkruns, maxDistanceKm = 50) {
          const current = allParkruns.find((p) => p.properties.eventname === currentEvent.eventName);
          if (!current) return [];
          const [currentLon, currentLat] = current.geometry.coordinates;
          const currentCountry = current.properties.countrycode;
          const currentSeries = current.properties.seriesid;
          return allParkruns.filter((parkrun) => {
            if (parkrun.properties.eventname === currentEvent.eventName) return false;
            if (parkrun.properties.countrycode !== currentCountry) return false;
            if (parkrun.properties.seriesid !== currentSeries) return false;
            const [lon, lat] = parkrun.geometry.coordinates;
            const latDiff = Math.abs(lat - currentLat);
            const lonDiff = Math.abs(lon - currentLon);
            if (latDiff > 0.5 || lonDiff > 0.5) return false;
            const distance = calculateDistance(currentLat, currentLon, lat, lon);
            return distance <= maxDistanceKm;
          }).map((parkrun) => {
            const [lon, lat] = parkrun.geometry.coordinates;
            const distance = calculateDistance(currentLat, currentLon, lat, lon);
            return {
              ...parkrun,
              distance
            };
          }).sort((a, b) => a.distance - b.distance);
        }
        function extractEventHistoryData() {
          var _a, _b;
          const title = (_b = (_a = document.querySelector("h1")) == null ? void 0 : _a.textContent.trim()) != null ? _b : "Event History";
          const eventNumbers = [];
          const dates = [];
          const rawDates = [];
          const finishers = [];
          const volunteers = [];
          const rows = document.querySelectorAll("tr.Results-table-row");
          Array.from(rows).reverse().forEach((row) => {
            const eventNumber = row.getAttribute("data-parkrun");
            if (eventNumber) {
              eventNumbers.push(eventNumber);
            }
            const date = row.getAttribute("data-date");
            if (date) {
              rawDates.push(date);
              const dateObj = new Date(date);
              const formattedDate = dateObj.toLocaleDateString(void 0, {
                year: "numeric",
                month: "short",
                day: "numeric"
              });
              dates.push(formattedDate);
            }
            const finishersCount = row.getAttribute("data-finishers");
            if (finishersCount) {
              finishers.push(parseInt(finishersCount, 10));
            }
            const volunteersCount = row.getAttribute("data-volunteers");
            if (volunteersCount) {
              volunteers.push(parseInt(volunteersCount, 10));
            }
          });
          return {
            title,
            eventNumbers,
            dates,
            rawDates,
            finishers,
            volunteers
          };
        }
        function findEventOnDate(historyData, targetDate) {
          const targetStr = targetDate.toISOString().split("T")[0];
          for (let i = 0; i < historyData.rawDates.length; i++) {
            if (historyData.rawDates[i] === targetStr) {
              return {
                date: historyData.dates[i],
                eventNumber: historyData.eventNumbers[i],
                finishers: historyData.finishers[i],
                volunteers: historyData.volunteers[i]
              };
            }
          }
          return null;
        }
        async function fetchEventHistory(eventName, domain) {
          var _a, _b;
          const CACHE_KEY = `parkrun_history_${eventName}`;
          try {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) {
              try {
                const { data, timestamp } = JSON.parse(cached);
                if (isInvalidHistoryData(data)) {
                  localStorage.removeItem(CACHE_KEY);
                  console.log(`Discarding invalid cached history for ${eventName}, re-fetching`);
                } else {
                  const age = Date.now() - timestamp;
                  if (age < CACHE_DURATION_MS) {
                    console.log(
                      `Using cached history for ${eventName} (${Math.round(age / 1e3 / 60)} minutes old)`
                    );
                    return data;
                  }
                }
              } catch (parseError) {
                console.log(`Cache parse error for ${eventName}, fetching fresh data`, parseError);
              }
            }
            const url = `${domain}/${eventName}/results/eventhistory/`;
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, "text/html");
            const title = (_b = (_a = doc.querySelector("h1")) == null ? void 0 : _a.textContent.trim()) != null ? _b : eventName;
            const eventNumbers = [];
            const dates = [];
            const rawDates = [];
            const finishers = [];
            const volunteers = [];
            const rows = doc.querySelectorAll("tr.Results-table-row");
            Array.from(rows).reverse().forEach((row) => {
              const eventNumber = row.getAttribute("data-parkrun");
              if (eventNumber) {
                eventNumbers.push(eventNumber);
              }
              const date = row.getAttribute("data-date");
              if (date) {
                rawDates.push(date);
                const dateObj = new Date(date);
                const formattedDate = dateObj.toLocaleDateString(void 0, {
                  year: "numeric",
                  month: "short",
                  day: "numeric"
                });
                dates.push(formattedDate);
              }
              const finishersCount = row.getAttribute("data-finishers");
              if (finishersCount) {
                finishers.push(parseInt(finishersCount, 10));
              }
              const volunteersCount = row.getAttribute("data-volunteers");
              if (volunteersCount) {
                volunteers.push(parseInt(volunteersCount, 10));
              }
            });
            const historyData = {
              eventName,
              title,
              eventNumbers,
              dates,
              rawDates,
              finishers,
              volunteers
            };
            if (isInvalidHistoryData(historyData)) {
              console.warn(
                `Event history for ${eventName} looks invalid (e.g. WAF block), not caching. Retry later.`
              );
              return null;
            }
            try {
              localStorage.setItem(
                CACHE_KEY,
                JSON.stringify({
                  data: historyData,
                  timestamp: Date.now()
                })
              );
            } catch (cacheError) {
              console.warn(`Failed to cache history for ${eventName}:`, cacheError);
            }
            return historyData;
          } catch (error) {
            console.error(`Failed to fetch event history for ${eventName}:`, error);
            return null;
          }
        }
        function createProgressUI() {
          const progressSection = document.createElement("div");
          progressSection.className = "parkrun-cancellation-progress";
          progressSection.style.padding = "15px";
          progressSection.style.backgroundColor = STYLES.backgroundColor;
          progressSection.style.borderRadius = "6px";
          progressSection.style.marginBottom = "15px";
          progressSection.style.border = `1px solid ${STYLES.gridColor}`;
          const heading = document.createElement("h4");
          heading.textContent = "Analyzing Nearby parkrun Impact";
          heading.style.margin = "0 0 12px 0";
          heading.style.color = STYLES.barColor;
          progressSection.appendChild(heading);
          const progressBar = document.createElement("div");
          progressBar.style.width = "100%";
          progressBar.style.height = "20px";
          progressBar.style.backgroundColor = "#3a3250";
          progressBar.style.borderRadius = "4px";
          progressBar.style.marginBottom = "10px";
          progressBar.style.overflow = "hidden";
          const progressFill = document.createElement("div");
          progressFill.style.width = "0%";
          progressFill.style.height = "100%";
          progressFill.style.backgroundColor = STYLES.lineColor;
          progressFill.style.transition = "width 0.3s ease";
          progressBar.appendChild(progressFill);
          progressSection.appendChild(progressBar);
          const progressText = document.createElement("div");
          progressText.style.fontSize = "13px";
          progressText.style.color = STYLES.subtleTextColor;
          progressText.style.marginBottom = "12px";
          progressSection.appendChild(progressText);
          const statusText = document.createElement("div");
          statusText.style.fontSize = "12px";
          statusText.style.color = STYLES.lineColor;
          statusText.style.fontWeight = "bold";
          statusText.style.marginBottom = "10px";
          progressSection.appendChild(statusText);
          const stopButton = document.createElement("button");
          stopButton.textContent = "Stop Analysis";
          stopButton.style.padding = "6px 12px";
          stopButton.style.backgroundColor = STYLES.alertColor;
          stopButton.style.color = STYLES.textColor;
          stopButton.style.border = "none";
          stopButton.style.borderRadius = "4px";
          stopButton.style.cursor = "pointer";
          stopButton.style.fontWeight = "bold";
          stopButton.style.fontSize = "12px";
          progressSection.appendChild(stopButton);
          return {
            progressSection,
            updateProgress: (current, total) => {
              const percent = Math.round(current / total * 100);
              progressFill.style.width = percent + "%";
              progressText.textContent = `${current}/${total} parkruns analyzed`;
            },
            updateStatus: (message) => {
              statusText.textContent = message;
            },
            stop: stopButton,
            hide: () => {
              progressSection.style.display = "none";
            }
          };
        }
        function renderCancellationSummary(eventShortName) {
          const section = document.createElement("div");
          section.style.padding = "20px";
          section.style.backgroundColor = "#2b223d";
          section.style.borderRadius = "8px";
          section.style.marginBottom = "20px";
          section.style.border = `1px solid ${STYLES.gridColor}`;
          const heading = document.createElement("h3");
          heading.textContent = "Cancellation Impact Analysis";
          heading.style.color = STYLES.barColor;
          heading.style.margin = "0 0 15px 0";
          heading.style.fontSize = "20px";
          section.appendChild(heading);
          const eventNameDiv = document.createElement("div");
          eventNameDiv.style.fontSize = "16px";
          eventNameDiv.style.color = STYLES.textColor;
          eventNameDiv.style.marginBottom = "4px";
          eventNameDiv.innerHTML = `<strong style="color: ${STYLES.lineColor};">${eventShortName}</strong>`;
          section.appendChild(eventNameDiv);
          if (state.gapInfo) {
            const mostRecent = getMostRecentCancellationDate(state.gapInfo, /* @__PURE__ */ new Date());
            if (mostRecent) {
              const cancellationDateLine = document.createElement("div");
              cancellationDateLine.style.fontSize = "14px";
              cancellationDateLine.style.color = STYLES.subtleTextColor;
              cancellationDateLine.style.marginBottom = "15px";
              cancellationDateLine.textContent = `Most recent cancellation date: ${mostRecent.toLocaleDateString(
                "en-AU",
                {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric"
                }
              )}`;
              section.appendChild(cancellationDateLine);
            }
          }
          const details = document.createElement("div");
          details.style.fontSize = "14px";
          details.style.lineHeight = "1.8";
          details.style.color = STYLES.subtleTextColor;
          details.style.marginBottom = "18px";
          details.innerHTML = `📍 Analyzing impact on nearby parkruns within 50km`;
          section.appendChild(details);
          const startButton = document.createElement("button");
          startButton.textContent = "▶ Start Analysis";
          startButton.className = "start-analysis-btn";
          startButton.style.padding = "12px 24px";
          startButton.style.backgroundColor = STYLES.lineColor;
          startButton.style.color = "#1c1b2a";
          startButton.style.border = "none";
          startButton.style.borderRadius = "6px";
          startButton.style.cursor = "pointer";
          startButton.style.fontWeight = "bold";
          startButton.style.fontSize = "14px";
          startButton.style.transition = "all 0.2s";
          startButton.addEventListener("mouseenter", () => {
            startButton.style.backgroundColor = "#0ea5e9";
            startButton.style.transform = "translateY(-1px)";
          });
          startButton.addEventListener("mouseleave", () => {
            startButton.style.backgroundColor = STYLES.lineColor;
            startButton.style.transform = "translateY(0)";
          });
          section.appendChild(startButton);
          return { section, startButton };
        }
        async function renderCancellationAnalysis() {
          var _a;
          const existing = document.querySelector(".parkrun-cancellation-impact");
          if (existing) {
            existing.remove();
          }
          const historyData = extractEventHistoryData();
          if (historyData.eventNumbers.length === 0) {
            console.log("No event history data found");
            return;
          }
          const gapInfo = detectEventGap(historyData, /* @__PURE__ */ new Date());
          if (!gapInfo) {
            console.log("No cancellation gap detected");
            return;
          }
          state.currentEvent = { ...historyData, eventName: getCurrentEventInfo().eventName };
          state.gapInfo = gapInfo;
          const eventInfo = getCurrentEventInfo();
          const container = document.createElement("div");
          container.className = "parkrun-cancellation-impact";
          container.style.width = "100%";
          container.style.maxWidth = "1200px";
          container.style.margin = "20px auto";
          container.style.padding = "15px";
          container.style.backgroundColor = STYLES.backgroundColor;
          container.style.borderRadius = "8px";
          container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
          if (!state.allParkruns || state.allParkruns.length === 0) {
            const msg = document.createElement("div");
            msg.style.padding = "10px";
            msg.style.color = STYLES.subtleTextColor;
            msg.style.textAlign = "center";
            msg.textContent = "Loading nearby parkruns...";
            container.appendChild(msg);
            placeHistoryPanel(container, "parkrun-cancellation-impact");
            return;
          }
          state.nearbyParkruns = findNearbyParkruns(eventInfo, state.allParkruns);
          if (state.nearbyParkruns.length === 0) {
            const msg = document.createElement("div");
            msg.style.padding = "10px";
            msg.style.color = STYLES.subtleTextColor;
            msg.style.textAlign = "center";
            msg.textContent = "No nearby parkruns found within 50km.";
            container.appendChild(msg);
            placeHistoryPanel(container, "parkrun-cancellation-impact");
            return;
          }
          const currentParkrun = state.allParkruns.find(
            (p) => p.properties.eventname === eventInfo.eventName
          );
          const eventShortName = ((_a = currentParkrun == null ? void 0 : currentParkrun.properties) == null ? void 0 : _a.EventShortName) || null;
          const { section: summarySection, startButton } = renderCancellationSummary(eventShortName);
          container.appendChild(summarySection);
          placeHistoryPanel(container, "parkrun-cancellation-impact");
          startButton.addEventListener("click", () => {
            startButton.disabled = true;
            startButton.textContent = "Starting...";
            startButton.style.opacity = "0.6";
            startButton.style.cursor = "not-allowed";
            const progressUI = createProgressUI();
            summarySection.insertAdjacentElement("afterend", progressUI.progressSection);
            state.fetchController = new AbortController();
            startBackgroundAnalysis(progressUI, container, summarySection);
          });
        }
        async function startBackgroundAnalysis(progressUI, container, summarySection) {
          const eventInfo = getCurrentEventInfo();
          const nearbyParkruns = state.nearbyParkruns;
          const allGaps = detectAllEventGaps(state.currentEvent, /* @__PURE__ */ new Date());
          const cancellationSaturdays = [];
          allGaps.forEach((gap) => {
            const saturdays = getCancellationSaturdays(gap.gapStartDate, gap.gapEndDate);
            cancellationSaturdays.push(...saturdays);
            if (gap.gapEndDateStr && dayOfWeekForDateString(gap.gapEndDateStr) === 6) {
              cancellationSaturdays.push(parseDateString(gap.gapEndDateStr));
            }
          });
          cancellationSaturdays.sort((a, b) => b - a);
          state.cancellationDates = cancellationSaturdays;
          console.log("All Cancellation Saturdays:", cancellationSaturdays);
          const nearbyHistories = [];
          const fetchFailures = [];
          for (let i = 0; i < nearbyParkruns.length; i++) {
            if (state.fetchController.signal.aborted) {
              console.log("Analysis stopped by user");
              break;
            }
            const parkrun = nearbyParkruns[i];
            const eventName = parkrun.properties.eventname;
            const shortName = parkrun.properties.EventShortName || eventName;
            const distance = parkrun.distance.toFixed(1);
            progressUI.updateStatus(`Fetching: ${shortName} (${distance}km)`);
            progressUI.updateProgress(i, nearbyParkruns.length);
            try {
              const historyData = await fetchEventHistory(eventName, eventInfo.url);
              if (historyData) {
                nearbyHistories.push({
                  parkrun,
                  historyData,
                  shortName,
                  distance
                });
              } else {
                fetchFailures.push({ parkrun, shortName, distance });
              }
            } catch (error) {
              console.error(`Failed to fetch ${eventName}:`, error);
              fetchFailures.push({ parkrun, shortName, distance });
            }
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          const histByEvent = /* @__PURE__ */ new Map();
          nearbyHistories.forEach((h) => histByEvent.set(h.parkrun.properties.eventname, h));
          const failByEvent = /* @__PURE__ */ new Map();
          fetchFailures.forEach((f) => failByEvent.set(f.parkrun.properties.eventname, f));
          const resultsByDate = {};
          const validCancellationDates = [];
          cancellationSaturdays.forEach((targetDate) => {
            const dateKey = targetDate.toISOString().split("T")[0];
            const results = [];
            nearbyParkruns.forEach((parkrun) => {
              const eventName = parkrun.properties.eventname;
              const hist = histByEvent.get(eventName);
              const fail = failByEvent.get(eventName);
              if (hist) {
                const { historyData, shortName, distance } = hist;
                const base = getBaselineEventsBefore(historyData, targetDate);
                const eventOnDate = findEventOnDate(historyData, targetDate);
                results.push({
                  eventName: parkrun.properties.eventname,
                  title: historyData.title,
                  displayName: shortName,
                  distance,
                  baseline: base.baseline,
                  eventOnDate,
                  historyData,
                  seasonalTrend: base,
                  change: eventOnDate ? {
                    finishersChange: eventOnDate.finishers - base.baseline.avgFinishers,
                    volunteersChange: eventOnDate.volunteers - base.baseline.avgVolunteers,
                    finishersPct: base.baseline.avgFinishers > 0 ? (eventOnDate.finishers - base.baseline.avgFinishers) / base.baseline.avgFinishers * 100 : 0,
                    volunteersPct: base.baseline.avgVolunteers > 0 ? (eventOnDate.volunteers - base.baseline.avgVolunteers) / base.baseline.avgVolunteers * 100 : 0
                  } : null
                });
              } else if (fail) {
                results.push({
                  eventName,
                  title: eventName,
                  displayName: fail.shortName,
                  distance: fail.distance,
                  baseline: { avgFinishers: 0, avgVolunteers: 0 },
                  eventOnDate: null,
                  historyData: null,
                  seasonalTrend: null,
                  change: null,
                  fetchFailed: true
                });
              }
            });
            const eventsHeld = results.filter((r) => r.eventOnDate).length;
            if (eventsHeld >= 1) {
              resultsByDate[dateKey] = results;
              validCancellationDates.push(targetDate);
            } else {
              console.log(
                `Skipping ${dateKey}: 0/${results.length} parkruns ran (regional or global closure)`
              );
            }
          });
          const finalCancellationDates = validCancellationDates.length > 0 ? validCancellationDates : cancellationSaturdays;
          progressUI.updateProgress(nearbyParkruns.length, nearbyParkruns.length);
          if (validCancellationDates.length === 0) {
            progressUI.updateStatus(
              "No valid cancellation dates found - no nearby parkruns held events on any detected date"
            );
            progressUI.stop.textContent = "Close";
            progressUI.stop.style.backgroundColor = STYLES.alertColor;
            const noDataMsg = document.createElement("div");
            noDataMsg.style.padding = "15px";
            noDataMsg.style.backgroundColor = "#3a3250";
            noDataMsg.style.borderRadius = "6px";
            noDataMsg.style.marginTop = "15px";
            noDataMsg.style.color = STYLES.textColor;
            noDataMsg.style.textAlign = "center";
            noDataMsg.innerHTML = `
        <h3 style="color: ${STYLES.alertColor}; margin: 0 0 10px 0;">⚠ No Valid Analysis Dates</h3>
        <p style="margin: 0 0 8px 0;">No nearby parkruns held events on any detected cancellation date, so there is nothing to compare.</p>
        <p style="margin: 0; color: ${STYLES.subtleTextColor}; font-size: 13px;">
          This suggests a regional or global closure (e.g. floods or COVID-19) rather than a single-event cancellation.
        </p>
      `;
            container.appendChild(noDataMsg);
            progressUI.stop.addEventListener("click", () => {
              progressUI.hide();
            });
            return;
          }
          progressUI.updateStatus(
            `Analysis complete! Found ${validCancellationDates.length} valid cancellation date(s)`
          );
          const startBtn = document.querySelector(".start-analysis-btn");
          if (startBtn) {
            startBtn.style.display = "none";
          }
          progressUI.stop.textContent = "Close";
          progressUI.stop.style.backgroundColor = STYLES.successColor;
          state.resultsByDate = resultsByDate;
          state.cancellationDates = finalCancellationDates;
          state.analysisComplete = true;
          if (state.currentCancellationIndex === -1 && finalCancellationDates.length > 0) {
            state.currentCancellationIndex = 0;
          }
          const navSection = createNavigationControls(
            container,
            resultsByDate,
            finalCancellationDates,
            state.currentCancellationIndex
          );
          summarySection.insertAdjacentElement("afterend", navSection);
          renderImpactResults(
            container,
            resultsByDate,
            finalCancellationDates,
            state.currentCancellationIndex
          );
          setTimeout(() => {
            progressUI.hide();
          }, 500);
          progressUI.stop.addEventListener("click", () => {
            progressUI.hide();
          });
        }
        function createNavigationControls(container, resultsByDate, cancellationDates, currentDateIndex) {
          const navSection = document.createElement("div");
          navSection.className = "parkrun-cancellation-nav";
          navSection.style.padding = "15px";
          navSection.style.backgroundColor = "#2b223d";
          navSection.style.borderRadius = "8px";
          navSection.style.marginBottom = "20px";
          navSection.style.border = `1px solid ${STYLES.gridColor}`;
          const navInfo = document.createElement("div");
          navInfo.style.color = STYLES.textColor;
          navInfo.style.fontSize = "14px";
          navInfo.style.marginBottom = "12px";
          navInfo.innerHTML = `
      <strong>${cancellationDates.length} Cancellation Date${cancellationDates.length !== 1 ? "s" : ""} Available</strong>
      <div style="color: ${STYLES.subtleTextColor}; font-size: 12px; margin-top: 4px;">
        Use dropdown or buttons to navigate • Keyboard: <kbd style="background: #3a3250; padding: 2px 6px; border-radius: 3px; font-family: monospace; border: 1px solid ${STYLES.gridColor};">←</kbd> <kbd style="background: #3a3250; padding: 2px 6px; border-radius: 3px; font-family: monospace; border: 1px solid ${STYLES.gridColor};">→</kbd>
      </div>
    `;
          navSection.appendChild(navInfo);
          const navControlsWrapper = document.createElement("div");
          navControlsWrapper.style.display = "flex";
          navControlsWrapper.style.alignItems = "center";
          navControlsWrapper.style.gap = "8px";
          navControlsWrapper.style.flexWrap = "wrap";
          const prevBtn = document.createElement("button");
          prevBtn.textContent = "←";
          prevBtn.style.padding = "6px 10px";
          const prevEnabled = currentDateIndex < cancellationDates.length - 1;
          prevBtn.style.backgroundColor = prevEnabled ? STYLES.lineColor : "#3a3250";
          prevBtn.style.color = prevEnabled ? "#2b223d" : STYLES.subtleTextColor;
          prevBtn.style.border = `1px solid ${STYLES.gridColor}`;
          prevBtn.style.borderRadius = "4px";
          prevBtn.style.cursor = prevEnabled ? "pointer" : "not-allowed";
          prevBtn.style.fontWeight = "bold";
          prevBtn.style.fontSize = "14px";
          prevBtn.style.transition = "all 0.2s ease";
          prevBtn.disabled = !prevEnabled;
          if (prevEnabled) {
            prevBtn.addEventListener("mouseenter", () => {
              prevBtn.style.transform = "translateY(-1px)";
              prevBtn.style.boxShadow = "0 2px 4px rgba(34, 211, 238, 0.3)";
            });
            prevBtn.addEventListener("mouseleave", () => {
              prevBtn.style.transform = "translateY(0)";
              prevBtn.style.boxShadow = "none";
            });
          }
          const dateDropdown = document.createElement("select");
          dateDropdown.style.padding = "6px 8px";
          dateDropdown.style.backgroundColor = "#3a3250";
          dateDropdown.style.color = STYLES.textColor;
          dateDropdown.style.border = `1px solid ${STYLES.gridColor}`;
          dateDropdown.style.borderRadius = "4px";
          dateDropdown.style.cursor = "pointer";
          dateDropdown.style.fontWeight = "bold";
          dateDropdown.style.fontSize = "12px";
          dateDropdown.style.minWidth = "220px";
          dateDropdown.style.flex = "1";
          cancellationDates.forEach((date, index) => {
            const option = document.createElement("option");
            const optionDateStr = date.toLocaleDateString(void 0, {
              year: "numeric",
              month: "short",
              day: "numeric",
              weekday: "short"
            });
            option.value = index;
            option.textContent = optionDateStr;
            option.selected = index === currentDateIndex;
            dateDropdown.appendChild(option);
          });
          const nextBtn = document.createElement("button");
          nextBtn.textContent = "→";
          nextBtn.style.padding = "6px 10px";
          const nextEnabled = currentDateIndex > 0;
          nextBtn.style.backgroundColor = nextEnabled ? STYLES.lineColor : "#3a3250";
          nextBtn.style.color = nextEnabled ? "#2b223d" : STYLES.subtleTextColor;
          nextBtn.style.border = `1px solid ${STYLES.gridColor}`;
          nextBtn.style.borderRadius = "4px";
          nextBtn.style.cursor = nextEnabled ? "pointer" : "not-allowed";
          nextBtn.style.fontWeight = "bold";
          nextBtn.style.fontSize = "14px";
          nextBtn.style.transition = "all 0.2s ease";
          nextBtn.disabled = !nextEnabled;
          if (nextEnabled) {
            nextBtn.addEventListener("mouseenter", () => {
              nextBtn.style.transform = "translateY(-1px)";
              nextBtn.style.boxShadow = "0 2px 4px rgba(34, 211, 238, 0.3)";
            });
            nextBtn.addEventListener("mouseleave", () => {
              nextBtn.style.transform = "translateY(0)";
              nextBtn.style.boxShadow = "none";
            });
          }
          navControlsWrapper.appendChild(prevBtn);
          navControlsWrapper.appendChild(dateDropdown);
          navControlsWrapper.appendChild(nextBtn);
          navSection.appendChild(navControlsWrapper);
          const updateResults = () => {
            const resultsDiv = container.querySelector(".parkrun-cancellation-results");
            if (resultsDiv) {
              resultsDiv.remove();
            }
            renderImpactResults(
              container,
              resultsByDate,
              cancellationDates,
              state.currentCancellationIndex
            );
            const latestNav = container.querySelector(".parkrun-cancellation-nav");
            if (latestNav) {
              const selects = latestNav.querySelectorAll("select");
              if (selects[0]) selects[0].value = state.currentCancellationIndex;
              const buttons = latestNav.querySelectorAll("button");
              const prev = buttons[0];
              const next = buttons[1];
              if (prev) {
                const enabled = state.currentCancellationIndex < cancellationDates.length - 1;
                prev.disabled = !enabled;
                prev.style.backgroundColor = enabled ? STYLES.lineColor : "#3a3250";
                prev.style.color = enabled ? "#2b223d" : STYLES.subtleTextColor;
                prev.style.cursor = enabled ? "pointer" : "not-allowed";
              }
              if (next) {
                const enabled = state.currentCancellationIndex > 0;
                next.disabled = !enabled;
                next.style.backgroundColor = enabled ? STYLES.lineColor : "#3a3250";
                next.style.color = enabled ? "#2b223d" : STYLES.subtleTextColor;
                next.style.cursor = enabled ? "pointer" : "not-allowed";
              }
            }
          };
          const handlePrev = () => {
            if (state.currentCancellationIndex < cancellationDates.length - 1) {
              state.currentCancellationIndex += 1;
              updateResults();
            }
          };
          const handleNext = () => {
            if (state.currentCancellationIndex > 0) {
              state.currentCancellationIndex -= 1;
              updateResults();
            }
          };
          const handleDropdownChange = (e) => {
            state.currentCancellationIndex = parseInt(e.target.value, 10);
            updateResults();
          };
          prevBtn.addEventListener("click", handlePrev);
          nextBtn.addEventListener("click", handleNext);
          dateDropdown.addEventListener("change", handleDropdownChange);
          if (state.keyboardHandler) {
            document.removeEventListener("keydown", state.keyboardHandler);
          }
          state.keyboardHandler = (e) => {
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "ArrowRight") handleNext();
          };
          document.addEventListener("keydown", state.keyboardHandler);
          return navSection;
        }
        function sortResults(results, column, direction) {
          const sorted = [...results];
          const getValue = (result) => {
            switch (column) {
              case "name":
                return result.displayName || result.eventName;
              case "distance":
                return parseFloat(result.distance);
              case "eventNumber":
                return result.eventOnDate ? parseInt(result.eventOnDate.eventNumber, 10) : -1;
              case "baselineFinishers":
                return result.baseline.avgFinishers;
              case "baselineVolunteers":
                return result.baseline.avgVolunteers;
              case "onDateFinishers":
                return result.eventOnDate ? result.eventOnDate.finishers : -1;
              case "onDateVolunteers":
                return result.eventOnDate ? result.eventOnDate.volunteers : -1;
              case "changeFinishers":
                return result.change ? result.change.finishersChange : -999999;
              case "changeVolunteers":
                return result.change ? result.change.volunteersChange : -999999;
              case "changePct":
                return result.change ? result.change.finishersPct : -999999;
              default:
                return 0;
            }
          };
          sorted.sort((a, b) => {
            const aVal = getValue(a);
            const bVal = getValue(b);
            return direction === "asc" ? aVal - bVal : bVal - aVal;
          });
          return sorted;
        }
        async function buildHtmlReport(resultsSection, meta) {
          const clone = resultsSection.cloneNode(true);
          const originalCanvases = resultsSection.querySelectorAll("canvas");
          const clonedCanvases = clone.querySelectorAll("canvas");
          originalCanvases.forEach((canvas, idx) => {
            try {
              const dataUrl = canvas.toDataURL("image/png");
              const img = document.createElement("img");
              img.src = dataUrl;
              img.alt = "Chart snapshot";
              img.style.maxWidth = "100%";
              img.style.display = "block";
              img.style.backgroundColor = "#2b223d";
              if (clonedCanvases[idx]) {
                clonedCanvases[idx].replaceWith(img);
              }
            } catch (error) {
              console.error("Failed to serialize chart canvas:", error);
            }
          });
          const mapSection = clone.querySelector(".parkrun-cancellation-impact-map");
          let leafletHead = "";
          let mapScript = "";
          if (mapSection && mapSection.getAttribute("data-map-state")) {
            const mapDiv = mapSection.querySelector('[id^="parkrun-impact-map-"]');
            if (mapDiv) {
              const newMapDiv = document.createElement("div");
              newMapDiv.id = "parkrun-standalone-map";
              newMapDiv.style.height = "400px";
              newMapDiv.style.width = "100%";
              newMapDiv.style.borderRadius = "4px";
              newMapDiv.setAttribute("aria-label", "Map of nearby parkruns: cancelled event at centre.");
              mapDiv.replaceWith(newMapDiv);
            }
            leafletHead = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" crossorigin="anonymous">';
            const gridColor = STYLES.gridColor;
            mapScript = '<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" crossorigin="anonymous"><\/script><script>(function(){var s=document.querySelector(".parkrun-cancellation-impact-map");if(!s)return;var j=s.getAttribute("data-map-state");if(!j)return;var d=JSON.parse(j);var m=L.map("parkrun-standalone-map",{preferCanvas:true}).setView([d.centreLat,d.centreLon],10);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"&copy; <a href=\\"https://www.openstreetmap.org/copyright\\">OpenStreetMap</a>"}).addTo(m);L.marker([d.centreLat,d.centreLon],{icon:L.divIcon({className:"impact-map-centre-marker",html:"<span style=\\"background:' + STYLES.barColor + ";width:24px;height:24px;border-radius:50%;border:2px solid " + gridColor + ';display:block;\\"></span>",iconSize:[24,24],iconAnchor:[12,12]})}).addTo(m).bindTooltip("Cancelled: "+d.centreTitle,{permanent:false,direction:"top",className:"impact-map-tooltip",opacity:1});d.points.forEach(function(p){L.circleMarker([p.lat,p.lon],{radius:p.radius,fillColor:p.fillColor,color:"' + gridColor + '",weight:1,fillOpacity:1}).addTo(m).bindTooltip(p.tooltipHtml,{permanent:false,direction:"top",className:"impact-map-tooltip",offset:[0,-p.radius],opacity:1});});var b=L.latLngBounds([d.bounds[0][0],d.bounds[0][1]],[d.bounds[1][0],d.bounds[1][1]]);if(b.getNorthEast().equals(b.getSouthWest()))b=b.pad(0.02);m.fitBounds(b,{padding:[40,40],maxZoom:12});})();<\/script>';
          }
          const stylesheet = `
      :root { color-scheme: dark; }
      body { margin: 0; padding: 20px; background: ${STYLES.backgroundColor}; color: ${STYLES.textColor}; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; line-height: 1.5; }
      a { color: ${STYLES.lineColor}; }
      h1, h2, h3, h4 { color: ${STYLES.barColor}; margin: 0 0 10px 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid ${STYLES.gridColor}; padding: 10px; text-align: left; }
      th { background: #2b223d; color: ${STYLES.barColor}; }
      tr:nth-child(even) td { background: #241c35; }
      tr:nth-child(odd) td { background: #1f182e; }
      .parkrun-cancellation-results { background: ${STYLES.backgroundColor}; padding: 16px; border-radius: 6px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25); }
      .chart-img { max-width: 100%; display: block; }
      .meta { margin-bottom: 16px; color: ${STYLES.subtleTextColor}; font-size: 13px; }
      .meta strong { color: ${STYLES.textColor}; }
      .impact-map-centre-marker{background:transparent!important;border:none!important}
      .leaflet-tooltip.impact-map-tooltip{background:#2b223d;color:#f3f4f6;border:1px solid rgba(243,244,246,0.18);padding:8px 10px}
      .leaflet-tooltip.impact-map-tooltip::before{border-top-color:#2b223d}
    `;
          const header = `
      <header>
        <h1>parkrun Cancellation Impact</h1>
        <div class="meta">
          <div><strong>Event:</strong> ${meta.eventShortName}</div>
          <div><strong>Cancelled date:</strong> ${meta.cancellationDateStr}</div>
          <div><strong>Generated:</strong> ${meta.generatedAt}</div>
        </div>
      </header>
    `;
          return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>parkrun Cancellation Impact - ${meta.eventShortName} - ${meta.cancellationDateStr}</title><style>${stylesheet}</style>${leafletHead}</head><body>${header}${clone.outerHTML}${mapScript}</body></html>`;
        }
        async function generateReportBlob(resultsSection, meta) {
          const html = await buildHtmlReport(resultsSection, meta);
          const filename = `parkrun-cancellation-impact-${meta.eventShortName}-${meta.cancellationDateStr}.html`;
          return {
            blob: new Blob([html], { type: "text/html" }),
            filename
          };
        }
        function buildSeasonalTrend(historyData, targetDate) {
          return getBaselineEventsBefore(historyData, targetDate);
        }
        function renderImpactResults(resultsContainer, resultsByDate, cancellationDates, currentDateIndex) {
          var _a, _b, _c, _d, _e;
          const currentDate = cancellationDates[currentDateIndex];
          const dateKey = currentDate.toISOString().split("T")[0];
          const results = resultsByDate[dateKey] || [];
          const dateStr = currentDate.toLocaleDateString(void 0, {
            year: "numeric",
            month: "short",
            day: "numeric"
          });
          const resultsSection = document.createElement("div");
          resultsSection.className = "parkrun-cancellation-results";
          resultsSection.style.marginTop = "20px";
          const tableHeading = document.createElement("h3");
          tableHeading.textContent = `Nearby parkrun Impact on ${dateStr}`;
          tableHeading.style.color = STYLES.barColor;
          tableHeading.style.marginTop = "20px";
          tableHeading.style.marginBottom = "12px";
          resultsSection.appendChild(tableHeading);
          const tableWrap = document.createElement("div");
          tableWrap.style.overflowX = "auto";
          const table = document.createElement("table");
          table.style.width = "100%";
          table.style.borderCollapse = "collapse";
          table.style.fontSize = "13px";
          table.style.color = STYLES.textColor;
          const thead = document.createElement("thead");
          thead.style.position = "sticky";
          thead.style.top = "0";
          thead.style.backgroundColor = "#2b223d";
          thead.style.zIndex = "10";
          const headerRow = document.createElement("tr");
          headerRow.style.borderBottom = `2px solid ${STYLES.gridColor}`;
          const headers = [
            {
              label: "parkrun",
              key: "name",
              align: "left",
              info: "Click column headers to sort. Default ordering is by distance."
            },
            {
              label: "Distance",
              key: "distance",
              align: "right",
              info: "Distance from cancelled event in kilometers."
            },
            {
              label: "Event #",
              key: "eventNumber",
              align: "right",
              info: `Event number on ${dateStr}. Lower numbers indicate newer parkruns.`
            },
            {
              label: "Baseline (Avg) Finishers",
              key: "baselineFinishers",
              align: "right",
              info: `12-event baseline average finishers for events before ${dateStr}.`
            },
            {
              label: "Baseline (Avg) Volunteers",
              key: "baselineVolunteers",
              align: "right",
              info: `12-event baseline average volunteers for events before ${dateStr}.`
            },
            {
              label: "On Date Finishers",
              key: "onDateFinishers",
              align: "right",
              info: `Actual finishers on ${dateStr}.`
            },
            {
              label: "On Date Volunteers",
              key: "onDateVolunteers",
              align: "right",
              info: `Actual volunteers on ${dateStr}.`
            },
            {
              label: "Change Finishers",
              key: "changeFinishers",
              align: "right",
              info: "Difference between actual and baseline finishers."
            },
            {
              label: "Change Volunteers",
              key: "changeVolunteers",
              align: "right",
              info: "Difference between actual and baseline volunteers."
            },
            {
              label: "Change % (Finishers)",
              key: "changePct",
              align: "right",
              info: "Percentage change in finishers compared to baseline."
            },
            {
              label: "Trend",
              key: "trend",
              align: "right",
              info: "Gain (+5 or more finishers), Loss (-5 or fewer), Stable (within ±5), Launched (event had not started), No Event, or Fetch failed (refresh page to retry)."
            }
          ];
          const renderTable = (sortedResults2) => {
            const existingTbody = table.querySelector("tbody");
            if (existingTbody) {
              existingTbody.remove();
            }
            const tbody = document.createElement("tbody");
            sortedResults2.forEach((result) => {
              const row = document.createElement("tr");
              row.style.borderBottom = `1px solid ${STYLES.gridColor}`;
              row.style.transition = "background-color 0.15s ease";
              const hasEvent = result.eventOnDate !== null;
              const fetchFailed = result.fetchFailed === true;
              if (!hasEvent && !fetchFailed) {
                row.style.opacity = "0.6";
              }
              row.addEventListener("mouseenter", () => {
                row.style.backgroundColor = hasEvent ? "rgba(34, 211, 238, 0.08)" : "rgba(243, 244, 246, 0.03)";
              });
              row.addEventListener("mouseleave", () => {
                row.style.backgroundColor = "transparent";
              });
              const nameCell = document.createElement("td");
              nameCell.style.padding = "10px";
              nameCell.style.textAlign = "left";
              nameCell.style.fontWeight = "bold";
              const link = document.createElement("a");
              link.href = `${getCurrentEventInfo().url}/${result.eventName}/results/eventhistory/`;
              link.textContent = result.displayName || result.eventName;
              link.style.color = STYLES.lineColor;
              link.style.textDecoration = "none";
              link.target = "_blank";
              link.addEventListener("mouseenter", () => {
                link.style.textDecoration = "underline";
              });
              link.addEventListener("mouseleave", () => {
                link.style.textDecoration = "none";
              });
              nameCell.appendChild(link);
              row.appendChild(nameCell);
              const distanceCell = document.createElement("td");
              distanceCell.style.padding = "10px";
              distanceCell.style.textAlign = "right";
              distanceCell.style.color = STYLES.subtleTextColor;
              distanceCell.textContent = `${result.distance}km`;
              row.appendChild(distanceCell);
              const eventNumberCell = document.createElement("td");
              eventNumberCell.style.padding = "10px";
              eventNumberCell.style.textAlign = "right";
              if (result.eventOnDate && result.eventOnDate.eventNumber) {
                eventNumberCell.textContent = result.eventOnDate.eventNumber;
                eventNumberCell.style.color = STYLES.textColor;
              } else {
                eventNumberCell.textContent = "—";
                eventNumberCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(eventNumberCell);
              const baselineFinishersCell = document.createElement("td");
              baselineFinishersCell.style.padding = "10px";
              baselineFinishersCell.style.textAlign = "right";
              if (fetchFailed) {
                baselineFinishersCell.textContent = "—";
                baselineFinishersCell.style.color = STYLES.subtleTextColor;
              } else {
                baselineFinishersCell.innerHTML = `<strong>${result.baseline.avgFinishers}</strong>`;
              }
              row.appendChild(baselineFinishersCell);
              const baselineVolunteersCell = document.createElement("td");
              baselineVolunteersCell.style.padding = "10px";
              baselineVolunteersCell.style.textAlign = "right";
              if (fetchFailed) {
                baselineVolunteersCell.textContent = "—";
                baselineVolunteersCell.style.color = STYLES.subtleTextColor;
              } else {
                baselineVolunteersCell.textContent = `${result.baseline.avgVolunteers}`;
              }
              row.appendChild(baselineVolunteersCell);
              const onDateFinishersCell = document.createElement("td");
              onDateFinishersCell.style.padding = "10px";
              onDateFinishersCell.style.textAlign = "right";
              if (result.eventOnDate) {
                const isMax = isFinishersMaxUpToEvent(
                  result.historyData,
                  result.eventOnDate.eventNumber,
                  result.eventOnDate.finishers
                );
                const emoji = isMax ? " 🏆" : "";
                onDateFinishersCell.innerHTML = `<strong>${result.eventOnDate.finishers}${emoji}</strong>`;
              } else {
                onDateFinishersCell.textContent = "—";
                onDateFinishersCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(onDateFinishersCell);
              const onDateVolunteersCell = document.createElement("td");
              onDateVolunteersCell.style.padding = "10px";
              onDateVolunteersCell.style.textAlign = "right";
              if (result.eventOnDate) {
                onDateVolunteersCell.textContent = `${result.eventOnDate.volunteers}`;
              } else {
                onDateVolunteersCell.textContent = "—";
                onDateVolunteersCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(onDateVolunteersCell);
              const changeFinishersCell = document.createElement("td");
              changeFinishersCell.style.padding = "10px";
              changeFinishersCell.style.textAlign = "right";
              if (result.change) {
                const finishersSign = result.change.finishersChange > 0 ? "+" : "";
                const finishersColor = result.change.finishersChange > 0 ? STYLES.successColor : STYLES.alertColor;
                changeFinishersCell.innerHTML = `<span style="color: ${finishersColor};">${finishersSign}${result.change.finishersChange}</span>`;
              } else {
                changeFinishersCell.textContent = "—";
                changeFinishersCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(changeFinishersCell);
              const changeVolunteersCell = document.createElement("td");
              changeVolunteersCell.style.padding = "10px";
              changeVolunteersCell.style.textAlign = "right";
              if (result.change) {
                const volunteersSign = result.change.volunteersChange > 0 ? "+" : "";
                const volunteersColor = result.change.volunteersChange > 0 ? STYLES.successColor : STYLES.alertColor;
                changeVolunteersCell.innerHTML = `<span style="color: ${volunteersColor};">${volunteersSign}${result.change.volunteersChange}</span>`;
              } else {
                changeVolunteersCell.textContent = "—";
                changeVolunteersCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(changeVolunteersCell);
              const changePctCell = document.createElement("td");
              changePctCell.style.padding = "10px";
              changePctCell.style.textAlign = "right";
              if (result.change) {
                const pctColor = result.change.finishersPct > 0 ? STYLES.successColor : STYLES.alertColor;
                const sign = result.change.finishersPct > 0 ? "+" : "";
                changePctCell.innerHTML = `<span style="color: ${pctColor};">${sign}${result.change.finishersPct.toFixed(1)}%</span>`;
              } else {
                changePctCell.textContent = "—";
                changePctCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(changePctCell);
              const trendCell = document.createElement("td");
              trendCell.style.padding = "10px";
              trendCell.style.textAlign = "right";
              if (fetchFailed) {
                trendCell.textContent = "Fetch failed";
                trendCell.style.color = STYLES.alertColor;
                trendCell.title = "Refresh page to retry";
              } else if (!result.eventOnDate) {
                const notHeldLabel = getNotHeldLabel(result.historyData, currentDate);
                trendCell.textContent = notHeldLabel != null ? notHeldLabel : "No Event";
                trendCell.style.color = STYLES.subtleTextColor;
              } else if (result.change.finishersChange < -5) {
                trendCell.textContent = "↓ Loss";
                trendCell.style.color = STYLES.alertColor;
              } else if (result.change.finishersChange > 5) {
                trendCell.textContent = "↑ Gain";
                trendCell.style.color = STYLES.successColor;
              } else {
                trendCell.textContent = "→ Stable";
                trendCell.style.color = STYLES.subtleTextColor;
              }
              row.appendChild(trendCell);
              tbody.appendChild(row);
            });
            table.appendChild(tbody);
          };
          headers.forEach((header) => {
            const th = document.createElement("th");
            th.style.padding = "10px";
            th.style.textAlign = header.align;
            th.style.color = STYLES.barColor;
            th.style.fontWeight = "bold";
            th.style.cursor = "pointer";
            th.style.userSelect = "none";
            th.style.position = "relative";
            th.style.transition = "background-color 0.15s ease";
            th.addEventListener("mouseenter", () => {
              th.style.backgroundColor = "rgba(34, 211, 238, 0.1)";
            });
            th.addEventListener("mouseleave", () => {
              th.style.backgroundColor = "transparent";
            });
            const headerText = document.createElement("span");
            headerText.textContent = header.label;
            headerText.style.marginRight = "4px";
            th.appendChild(headerText);
            const sortIndicator = document.createElement("span");
            sortIndicator.style.fontSize = "10px";
            sortIndicator.style.opacity = state.sortColumn === header.key ? "1" : "0.3";
            sortIndicator.textContent = state.sortColumn === header.key ? state.sortDirection === "asc" ? "▲" : "▼" : "▲";
            th.appendChild(sortIndicator);
            const infoIcon = document.createElement("span");
            infoIcon.textContent = " ℹ";
            infoIcon.style.fontSize = "12px";
            infoIcon.style.opacity = "0.6";
            infoIcon.style.cursor = "help";
            infoIcon.style.transition = "opacity 0.2s ease";
            infoIcon.title = header.info;
            infoIcon.addEventListener("mouseenter", () => {
              infoIcon.style.opacity = "1";
            });
            infoIcon.addEventListener("mouseleave", () => {
              infoIcon.style.opacity = "0.6";
            });
            th.appendChild(infoIcon);
            th.addEventListener("click", () => {
              if (state.sortColumn === header.key) {
                state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
              } else {
                state.sortColumn = header.key;
                state.sortDirection = "asc";
              }
              const sortedResults2 = sortResults(results, state.sortColumn, state.sortDirection);
              renderTable(sortedResults2);
              headers.forEach((h, idx) => {
                const headerCell = headerRow.children[idx];
                const indicator = headerCell.children[1];
                if (h.key === state.sortColumn) {
                  indicator.style.opacity = "1";
                  indicator.textContent = state.sortDirection === "asc" ? "▲" : "▼";
                } else {
                  indicator.style.opacity = "0.3";
                  indicator.textContent = "▲";
                }
              });
            });
            headerRow.appendChild(th);
          });
          thead.appendChild(headerRow);
          table.appendChild(thead);
          const sortedResults = sortResults(results, state.sortColumn, state.sortDirection);
          renderTable(sortedResults);
          tableWrap.appendChild(table);
          resultsSection.appendChild(tableWrap);
          const resultsHeld = results.filter((r) => r.eventOnDate != null);
          const centreParkrun = (_a = state.allParkruns) == null ? void 0 : _a.find(
            (p) => {
              var _a2;
              return p.properties.eventname === ((_a2 = state.currentEvent) == null ? void 0 : _a2.eventName);
            }
          );
          if (resultsHeld.length > 0 && centreParkrun && typeof L !== "undefined") {
            let buildEventTooltip = function(result) {
              var _a2, _b2, _c2, _d2;
              const name = escapeHtml(result.displayName || result.eventName);
              const rows = [];
              rows.push("Distance: " + result.distance + "km");
              if (result.eventOnDate && result.eventOnDate.eventNumber) {
                rows.push("Event #: " + result.eventOnDate.eventNumber);
              }
              rows.push("Baseline (avg) finishers: " + ((_b2 = (_a2 = result.baseline) == null ? void 0 : _a2.avgFinishers) != null ? _b2 : "—"));
              rows.push("Baseline (avg) volunteers: " + ((_d2 = (_c2 = result.baseline) == null ? void 0 : _c2.avgVolunteers) != null ? _d2 : "—"));
              if (result.eventOnDate) {
                rows.push("On date finishers: " + result.eventOnDate.finishers);
                rows.push("On date volunteers: " + result.eventOnDate.volunteers);
              }
              if (result.change) {
                const fSign = result.change.finishersChange > 0 ? "+" : "";
                const vSign = result.change.volunteersChange > 0 ? "+" : "";
                rows.push("Change finishers: " + fSign + result.change.finishersChange);
                rows.push("Change volunteers: " + vSign + result.change.volunteersChange);
                const pctSign = result.change.finishersPct > 0 ? "+" : "";
                rows.push(
                  "Change % (finishers): " + pctSign + result.change.finishersPct.toFixed(1) + "%"
                );
              }
              const trendText = result.change ? result.change.finishersChange > 5 ? "↑ Gain" : result.change.finishersChange < -5 ? "↓ Loss" : "→ Stable" : "—";
              rows.push("Trend: " + trendText);
              return '<div class="impact-map-tooltip-content" style="min-width:200px;"><div class="impact-map-tooltip-name" style="font-size:14px;font-weight:bold;margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid rgba(243,244,246,0.2);color:#f3f4f6;">' + name + '</div><div style="font-size:12px;line-height:1.5;color:#d1d5db;">' + rows.join("<br>") + "</div></div>";
            }, escapeHtml = function(text) {
              const div = document.createElement("div");
              div.textContent = text;
              return div.innerHTML;
            };
            const [centreLon, centreLat] = centreParkrun.geometry.coordinates;
            const mapPoints = resultsHeld.map((r) => {
              const parkrun = state.nearbyParkruns.find((p) => p.properties.eventname === r.eventName);
              if (!parkrun) return null;
              const [lon, lat] = parkrun.geometry.coordinates;
              const bearing = calculateBearing(centreLat, centreLon, lat, lon);
              const distanceKm = parseFloat(r.distance, 10);
              const pct = r.change ? r.change.finishersPct : 0;
              const absPct = Math.abs(pct);
              const isStable = absPct <= 5;
              return {
                result: r,
                lat,
                lon,
                bearing,
                distanceKm,
                pct,
                isStable
              };
            }).filter(Boolean);
            if (!document.querySelector('link[href*="leaflet.css"]')) {
              const leafletCss = document.createElement("link");
              leafletCss.rel = "stylesheet";
              leafletCss.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
              leafletCss.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
              leafletCss.crossOrigin = "anonymous";
              document.head.appendChild(leafletCss);
            }
            if (!document.getElementById("parkrun-impact-map-styles")) {
              const styleEl = document.createElement("style");
              styleEl.id = "parkrun-impact-map-styles";
              styleEl.textContent = ".impact-map-centre-marker{background:transparent!important;border:none!important}.leaflet-tooltip.impact-map-tooltip{background:#2b223d;color:#f3f4f6;border:1px solid rgba(243,244,246,0.18);padding:8px 10px}.leaflet-tooltip.impact-map-tooltip::before{border-top-color:#2b223d}";
              document.head.appendChild(styleEl);
            }
            const mapSection = document.createElement("div");
            mapSection.className = "parkrun-cancellation-impact-map";
            mapSection.style.marginTop = "16px";
            mapSection.style.padding = "12px";
            mapSection.style.backgroundColor = "#3a3250";
            mapSection.style.borderRadius = "4px";
            const mapHeading = document.createElement("h3");
            mapHeading.textContent = "Impact map";
            mapHeading.style.color = STYLES.barColor;
            mapHeading.style.margin = "0 0 10px 0";
            mapSection.appendChild(mapHeading);
            const mapDiv = document.createElement("div");
            mapDiv.id = "parkrun-impact-map-" + Date.now();
            mapDiv.style.height = "400px";
            mapDiv.style.width = "100%";
            mapDiv.style.borderRadius = "4px";
            mapDiv.setAttribute("aria-label", "Map of nearby parkruns: cancelled event at centre.");
            mapSection.appendChild(mapDiv);
            resultsSection.appendChild(mapSection);
            const map = L.map(mapDiv, { preferCanvas: true }).setView([centreLat, centreLon], 10);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }).addTo(map);
            const centreTitle = (_e = (_d = (_b = state.currentEvent) == null ? void 0 : _b.title) != null ? _d : (_c = state.currentEvent) == null ? void 0 : _c.eventName) != null ? _e : "Cancelled event";
            L.marker([centreLat, centreLon], {
              icon: L.divIcon({
                className: "impact-map-centre-marker",
                html: '<span style="background:' + STYLES.barColor + ";width:24px;height:24px;border-radius:50%;border:2px solid " + STYLES.gridColor + ';display:block;"></span>',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
              })
            }).addTo(map).bindTooltip("Cancelled: " + centreTitle, {
              permanent: false,
              direction: "top",
              className: "impact-map-tooltip",
              opacity: 1,
              openDelay: 0,
              closeDelay: 0
            });
            const STABLE_RADIUS = 8;
            const MIN_RADIUS = 10;
            const MAX_RADIUS = 28;
            const PCT_FOR_MAX = 50;
            const bounds = [
              [centreLat, centreLon],
              [centreLat, centreLon]
            ];
            const mapStatePoints = [];
            mapPoints.forEach(({ result, lat, lon, pct, isStable }) => {
              const radius = isStable ? STABLE_RADIUS : MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.min(1, Math.abs(pct) / PCT_FOR_MAX);
              const fill = isStable ? STYLES.subtleTextColor : pct > 0 ? STYLES.successColor : STYLES.alertColor;
              bounds[0][0] = Math.min(bounds[0][0], lat);
              bounds[0][1] = Math.min(bounds[0][1], lon);
              bounds[1][0] = Math.max(bounds[1][0], lat);
              bounds[1][1] = Math.max(bounds[1][1], lon);
              mapStatePoints.push({
                lat,
                lon,
                tooltipHtml: buildEventTooltip(result),
                radius,
                fillColor: fill
              });
              L.circleMarker([lat, lon], {
                radius,
                fillColor: fill,
                color: STYLES.gridColor,
                weight: 1,
                fillOpacity: 1
              }).addTo(map).bindTooltip(buildEventTooltip(result), {
                permanent: false,
                direction: "top",
                className: "impact-map-tooltip",
                offset: [0, -radius],
                opacity: 1,
                openDelay: 0,
                closeDelay: 0
              });
            });
            const southWest = [bounds[0][0], bounds[0][1]];
            const northEast = [bounds[1][0], bounds[1][1]];
            let latLngBounds = L.latLngBounds(southWest, northEast);
            if (latLngBounds.getNorthEast().equals(latLngBounds.getSouthWest())) {
              latLngBounds = latLngBounds.pad(0.02);
            }
            map.fitBounds(latLngBounds, { padding: [40, 40], maxZoom: 12 });
            requestAnimationFrame(function() {
              requestAnimationFrame(function() {
                map.invalidateSize();
                map.fitBounds(latLngBounds, { padding: [40, 40], maxZoom: 12 });
              });
            });
            const mapState = {
              centreLat,
              centreLon,
              centreTitle,
              bounds: [
                [latLngBounds.getSouthWest().lat, latLngBounds.getSouthWest().lng],
                [latLngBounds.getNorthEast().lat, latLngBounds.getNorthEast().lng]
              ],
              points: mapStatePoints
            };
            mapSection.setAttribute("data-map-state", JSON.stringify(mapState));
          }
          const seasonalTrend = buildSeasonalTrend(state.currentEvent, currentDate);
          const trendSection = document.createElement("div");
          trendSection.style.marginTop = "16px";
          trendSection.style.padding = "12px";
          trendSection.style.backgroundColor = "#3a3250";
          trendSection.style.borderRadius = "4px";
          const trendHeading = document.createElement("h3");
          trendHeading.textContent = "Cancelled Event Seasonal Trend";
          trendHeading.style.color = STYLES.barColor;
          trendHeading.style.margin = "0 0 8px 0";
          trendSection.appendChild(trendHeading);
          const windowText = document.createElement("div");
          const startStr = seasonalTrend.window.start.toLocaleDateString(void 0, {
            year: "numeric",
            month: "short",
            day: "numeric"
          });
          const endStr = seasonalTrend.window.end.toLocaleDateString(void 0, {
            year: "numeric",
            month: "short",
            day: "numeric"
          });
          windowText.style.color = STYLES.textColor;
          windowText.style.fontSize = "13px";
          windowText.style.marginBottom = "6px";
          windowText.innerHTML = `Window: ${startStr} → ${endStr} (12-event baseline)`;
          trendSection.appendChild(windowText);
          const trendStats = document.createElement("div");
          trendStats.style.color = STYLES.textColor;
          trendStats.style.fontSize = "13px";
          trendStats.style.display = "grid";
          trendStats.style.gridTemplateColumns = "repeat(auto-fit, minmax(200px, 1fr))";
          trendStats.style.gap = "8px";
          trendStats.innerHTML = `
      <div>Average finishers: <strong>${seasonalTrend.baseline.avgFinishers}</strong></div>
      <div>Min finishers: <strong>${seasonalTrend.baseline.minFinishers}</strong></div>
      <div>Max finishers: <strong>${seasonalTrend.baseline.maxFinishers}</strong></div>
      <div>Average volunteers: <strong>${seasonalTrend.baseline.avgVolunteers}</strong></div>
      <div>Min volunteers: <strong>${seasonalTrend.baseline.minVolunteers}</strong></div>
      <div>Max volunteers: <strong>${seasonalTrend.baseline.maxVolunteers}</strong></div>
      <div>Total events: <strong>${seasonalTrend.baseline.totalEvents}</strong></div>
    `;
          trendSection.appendChild(trendStats);
          if (typeof Chart !== "undefined" && seasonalTrend.filtered.finishers && seasonalTrend.filtered.finishers.length > 0) {
            const trendCanvas = document.createElement("canvas");
            trendCanvas.style.marginTop = "12px";
            trendSection.appendChild(trendCanvas);
            new Chart(trendCanvas.getContext("2d"), {
              type: "line",
              data: {
                labels: seasonalTrend.filtered.dates,
                datasets: [
                  {
                    label: "Finishers",
                    data: seasonalTrend.filtered.finishers,
                    borderColor: STYLES.lineColor,
                    backgroundColor: "rgba(34, 211, 238, 0.25)",
                    tension: 0.2,
                    fill: true
                  },
                  {
                    label: "Volunteers",
                    data: seasonalTrend.filtered.volunteers,
                    borderColor: STYLES.successColor,
                    backgroundColor: "rgba(16, 185, 129, 0.18)",
                    tension: 0.2,
                    fill: true
                  },
                  {
                    label: "Finishers baseline avg",
                    data: seasonalTrend.filtered.dates.map(() => seasonalTrend.baseline.avgFinishers),
                    borderColor: STYLES.barColor,
                    borderDash: [6, 4],
                    pointRadius: 0
                  },
                  {
                    label: "Volunteers baseline avg",
                    data: seasonalTrend.filtered.dates.map(() => seasonalTrend.baseline.avgVolunteers),
                    borderColor: STYLES.gridColor,
                    borderDash: [6, 4],
                    pointRadius: 0
                  }
                ]
              },
              options: {
                animation: false,
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.6,
                plugins: {
                  legend: { labels: { color: STYLES.textColor } },
                  title: {
                    display: true,
                    text: "Finishers & volunteers over baseline window",
                    color: STYLES.textColor
                  }
                },
                scales: {
                  x: {
                    ticks: { color: STYLES.subtleTextColor },
                    grid: { color: STYLES.gridColor }
                  },
                  y: {
                    beginAtZero: true,
                    ticks: { precision: 0, color: STYLES.subtleTextColor },
                    grid: { color: STYLES.gridColor },
                    title: { display: true, text: "Finishers", color: STYLES.textColor }
                  }
                }
              }
            });
          } else {
            const emptyMsg = document.createElement("div");
            emptyMsg.style.color = STYLES.subtleTextColor;
            emptyMsg.style.fontSize = "12px";
            emptyMsg.style.marginTop = "8px";
            emptyMsg.textContent = "No historical data available for the baseline window.";
            trendSection.appendChild(emptyMsg);
          }
          resultsSection.appendChild(trendSection);
          const positiveChanges = results.filter(
            (r) => r.change && r.change.finishersChange > 0 && r.change.finishersPct !== void 0
          );
          const topAbsolute = [...positiveChanges].sort((a, b) => b.change.finishersChange - a.change.finishersChange).slice(0, 1);
          const topRelative = [...positiveChanges].filter((r) => r.change.finishersPct > 0).sort((a, b) => b.change.finishersPct - a.change.finishersPct).slice(0, 1);
          const impactedSection = document.createElement("div");
          impactedSection.style.marginTop = "18px";
          impactedSection.style.padding = "12px";
          impactedSection.style.backgroundColor = "#2b223d";
          impactedSection.style.borderRadius = "4px";
          const impactedHeading = document.createElement("h3");
          impactedHeading.textContent = "Most Impacted parkruns";
          impactedHeading.style.color = STYLES.barColor;
          impactedHeading.style.margin = "0 0 10px 0";
          impactedSection.appendChild(impactedHeading);
          const impactedSummary = document.createElement("div");
          impactedSummary.style.color = STYLES.textColor;
          impactedSummary.style.fontSize = "13px";
          if (topAbsolute.length === 0) {
            impactedSummary.textContent = "No nearby parkruns saw an attendance increase on this date.";
            impactedSection.appendChild(impactedSummary);
          } else {
            const summaries = [];
            if (topAbsolute[0]) {
              const r = topAbsolute[0];
              summaries.push(
                `Largest absolute gain: <strong>${r.displayName || r.eventName}</strong> (+${r.change.finishersChange} finishers, ${r.change.finishersPct.toFixed(1)}%)`
              );
            }
            if (topRelative[0]) {
              const r = topRelative[0];
              summaries.push(
                `Largest relative gain: <strong>${r.displayName || r.eventName}</strong> (+${r.change.finishersPct.toFixed(1)}%, +${r.change.finishersChange} finishers)`
              );
            }
            impactedSummary.innerHTML = summaries.join("<br>");
            impactedSection.appendChild(impactedSummary);
            const impactedList = [topAbsolute[0], topRelative[0]].filter(Boolean);
            const seen = /* @__PURE__ */ new Set();
            impactedList.forEach((r) => {
              if (!r || !r.seasonalTrend || !r.seasonalTrend.filtered) return;
              if (seen.has(r.eventName)) return;
              seen.add(r.eventName);
              const card = document.createElement("div");
              card.style.marginTop = "12px";
              card.style.padding = "10px";
              card.style.backgroundColor = "#3a3250";
              card.style.borderRadius = "4px";
              const title = document.createElement("div");
              title.style.color = STYLES.textColor;
              title.style.fontWeight = "bold";
              title.style.marginBottom = "6px";
              title.textContent = r.displayName || r.eventName;
              card.appendChild(title);
              const stats = document.createElement("div");
              stats.style.color = STYLES.textColor;
              stats.style.fontSize = "12px";
              stats.style.display = "grid";
              stats.style.gridTemplateColumns = "repeat(auto-fit, minmax(160px, 1fr))";
              stats.style.gap = "6px";
              stats.innerHTML = `
          <div>Avg finishers: <strong>${r.seasonalTrend.baseline.avgFinishers}</strong></div>
          <div>Min finishers: <strong>${r.seasonalTrend.baseline.minFinishers}</strong></div>
          <div>Max finishers: <strong>${r.seasonalTrend.baseline.maxFinishers}</strong></div>
          <div>Avg volunteers: <strong>${r.seasonalTrend.baseline.avgVolunteers}</strong></div>
          <div>Min volunteers: <strong>${r.seasonalTrend.baseline.minVolunteers}</strong></div>
          <div>Max volunteers: <strong>${r.seasonalTrend.baseline.maxVolunteers}</strong></div>
        `;
              card.appendChild(stats);
              if (typeof Chart !== "undefined" && r.seasonalTrend.filtered.finishers && r.seasonalTrend.filtered.finishers.length > 0) {
                const canvas = document.createElement("canvas");
                canvas.style.marginTop = "10px";
                card.appendChild(canvas);
                const chartLabels = [...r.seasonalTrend.filtered.dates];
                const chartFinishers = [...r.seasonalTrend.filtered.finishers];
                const chartVolunteers = [...r.seasonalTrend.filtered.volunteers];
                const cancelDateStr = dateStr;
                if (r.eventOnDate) {
                  chartLabels.push(cancelDateStr);
                  chartFinishers.push(r.eventOnDate.finishers);
                  chartVolunteers.push(r.eventOnDate.volunteers);
                }
                new Chart(canvas.getContext("2d"), {
                  type: "line",
                  data: {
                    labels: chartLabels,
                    datasets: [
                      {
                        label: "Finishers",
                        data: chartFinishers,
                        borderColor: STYLES.lineColor,
                        backgroundColor: "rgba(34, 211, 238, 0.25)",
                        tension: 0.2,
                        fill: true
                      },
                      {
                        label: "Volunteers",
                        data: chartVolunteers,
                        borderColor: STYLES.successColor,
                        backgroundColor: "rgba(16, 185, 129, 0.18)",
                        tension: 0.2,
                        fill: true
                      },
                      {
                        label: "Finishers baseline avg",
                        data: chartLabels.map(() => r.seasonalTrend.baseline.avgFinishers),
                        borderColor: STYLES.barColor,
                        borderDash: [6, 4],
                        pointRadius: 0
                      },
                      {
                        label: "Volunteers baseline avg",
                        data: chartLabels.map(() => r.seasonalTrend.baseline.avgVolunteers),
                        borderColor: STYLES.gridColor,
                        borderDash: [6, 4],
                        pointRadius: 0
                      }
                    ]
                  },
                  options: {
                    animation: false,
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 1.6,
                    plugins: {
                      legend: { labels: { color: STYLES.textColor } },
                      title: { display: true, text: "Seasonal trend", color: STYLES.textColor }
                    },
                    scales: {
                      x: { ticks: { color: STYLES.subtleTextColor }, grid: { color: STYLES.gridColor } },
                      y: {
                        beginAtZero: true,
                        ticks: { precision: 0, color: STYLES.subtleTextColor },
                        grid: { color: STYLES.gridColor },
                        title: { display: true, text: "Count", color: STYLES.textColor }
                      }
                    }
                  }
                });
              }
              impactedSection.appendChild(card);
            });
          }
          resultsSection.appendChild(impactedSection);
          if (typeof Chart !== "undefined") {
            const chartsContainer = document.createElement("div");
            chartsContainer.style.marginTop = "30px";
            const chartsHeading = document.createElement("h3");
            chartsHeading.textContent = "Visual Impact Analysis";
            chartsHeading.style.color = STYLES.barColor;
            chartsHeading.style.marginBottom = "15px";
            chartsContainer.appendChild(chartsHeading);
            const chartsGrid = document.createElement("div");
            chartsGrid.style.display = "grid";
            chartsGrid.style.gridTemplateColumns = "1fr 1fr";
            chartsGrid.style.gap = "20px";
            const finishersCanvas = document.createElement("canvas");
            const finishersContainer = document.createElement("div");
            finishersContainer.style.minWidth = "0";
            finishersContainer.appendChild(finishersCanvas);
            chartsGrid.appendChild(finishersContainer);
            const volunteersCanvas = document.createElement("canvas");
            const volunteersContainer = document.createElement("div");
            volunteersContainer.style.minWidth = "0";
            volunteersContainer.appendChild(volunteersCanvas);
            chartsGrid.appendChild(volunteersContainer);
            chartsContainer.appendChild(chartsGrid);
            resultsSection.appendChild(chartsContainer);
            const finishersLabels = results.filter((r) => r.eventOnDate).map((r) => r.title || r.eventName);
            const finishersBaseline = results.filter((r) => r.eventOnDate).map((r) => r.baseline.avgFinishers);
            const finishersActual = results.filter((r) => r.eventOnDate).map((r) => r.eventOnDate.finishers);
            new Chart(finishersCanvas.getContext("2d"), {
              type: "bar",
              data: {
                labels: finishersLabels,
                datasets: [
                  {
                    label: "Baseline (12-event avg)",
                    data: finishersBaseline,
                    backgroundColor: STYLES.barColor,
                    borderColor: STYLES.barColor,
                    borderWidth: 1
                  },
                  {
                    label: `Actual on ${dateStr}`,
                    data: finishersActual,
                    backgroundColor: STYLES.lineColor,
                    borderColor: STYLES.lineColor,
                    borderWidth: 1
                  }
                ]
              },
              options: {
                animation: false,
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.5,
                plugins: {
                  legend: { labels: { color: STYLES.textColor } },
                  title: {
                    display: true,
                    text: "Finishers: Baseline vs Actual",
                    color: STYLES.textColor
                  }
                },
                scales: {
                  x: {
                    ticks: { color: STYLES.subtleTextColor, display: false },
                    grid: { color: STYLES.gridColor }
                  },
                  y: {
                    beginAtZero: true,
                    title: { display: true, text: "Finishers", color: STYLES.textColor },
                    ticks: { precision: 0, color: STYLES.subtleTextColor },
                    grid: { color: STYLES.gridColor }
                  }
                }
              }
            });
            const volunteersBaseline = results.filter((r) => r.eventOnDate).map((r) => r.baseline.avgVolunteers);
            const volunteersActual = results.filter((r) => r.eventOnDate).map((r) => r.eventOnDate.volunteers);
            new Chart(volunteersCanvas.getContext("2d"), {
              type: "bar",
              data: {
                labels: finishersLabels,
                datasets: [
                  {
                    label: "Baseline (12-event avg)",
                    data: volunteersBaseline,
                    backgroundColor: STYLES.barColor,
                    borderColor: STYLES.barColor,
                    borderWidth: 1
                  },
                  {
                    label: `Actual on ${dateStr}`,
                    data: volunteersActual,
                    backgroundColor: STYLES.lineColor,
                    borderColor: STYLES.lineColor,
                    borderWidth: 1
                  }
                ]
              },
              options: {
                animation: false,
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.5,
                plugins: {
                  legend: { labels: { color: STYLES.textColor } },
                  title: {
                    display: true,
                    text: "Volunteers: Baseline vs Actual",
                    color: STYLES.textColor
                  }
                },
                scales: {
                  x: {
                    ticks: { color: STYLES.subtleTextColor, display: false },
                    grid: { color: STYLES.gridColor }
                  },
                  y: {
                    beginAtZero: true,
                    title: { display: true, text: "Volunteers", color: STYLES.textColor },
                    ticks: { precision: 0, color: STYLES.subtleTextColor },
                    grid: { color: STYLES.gridColor }
                  }
                }
              }
            });
          }
          const summary = document.createElement("div");
          summary.style.marginTop = "20px";
          summary.style.padding = "12px";
          summary.style.backgroundColor = "#3a3250";
          summary.style.borderRadius = "4px";
          const summaryHeading = document.createElement("h4");
          summaryHeading.textContent = "Summary";
          summaryHeading.style.margin = "0 0 8px 0";
          summaryHeading.style.color = STYLES.lineColor;
          summary.appendChild(summaryHeading);
          const eventsWithData = results.filter((r) => r.eventOnDate && r.change);
          const totalGain = eventsWithData.reduce((sum, r) => sum + r.change.finishersChange, 0);
          const totalVolunteerGain = eventsWithData.reduce(
            (sum, r) => sum + r.change.volunteersChange,
            0
          );
          const avgChangeFinishers = eventsWithData.length > 0 ? Math.round(totalGain / eventsWithData.length) : 0;
          const avgChangeVolunteers = eventsWithData.length > 0 ? Math.round(
            eventsWithData.reduce((sum, r) => sum + r.change.volunteersChange, 0) / eventsWithData.length
          ) : 0;
          const summaryText = document.createElement("div");
          summaryText.style.fontSize = "13px";
          summaryText.style.color = STYLES.textColor;
          summaryText.innerHTML = `
      <p style="margin: 4px 0;">
        <strong>${results.length}</strong> nearby parkruns analyzed
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="parkruns within 50km of the cancelled event in the same country and series">ℹ</span>
      </p>
      <p style="margin: 4px 0;">
        <strong>${eventsWithData.length}</strong> held events on ${dateStr}
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="Number of nearby parkruns that ran on this date">ℹ</span>
      </p>
      <p style="margin: 4px 0;">
        Average change in finishers: <span style="color: ${avgChangeFinishers < 0 ? STYLES.alertColor : STYLES.successColor}; font-weight: bold;">${avgChangeFinishers > 0 ? "+" : ""}${avgChangeFinishers}</span>
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="Mean difference between actual finishers and 12-event baseline average across events that ran">ℹ</span>
      </p>
      <p style="margin: 4px 0;">
        Average change in volunteers: <span style="color: ${avgChangeVolunteers < 0 ? STYLES.alertColor : STYLES.successColor}; font-weight: bold;">${avgChangeVolunteers > 0 ? "+" : ""}${avgChangeVolunteers}</span>
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="Mean difference between actual volunteers and 12-event baseline average across events that ran">ℹ</span>
      </p>
      <p style="margin: 4px 0;">
        Estimated total additional finishers: <span style="color: ${totalGain < 0 ? STYLES.alertColor : STYLES.successColor}; font-weight: bold;">${totalGain > 0 ? "+" : ""}${totalGain}</span>
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="Sum of all finisher changes across nearby parkruns - positive indicates runners redistributed from the cancelled event">ℹ</span>
      </p>
      <p style="margin: 4px 0;">
        Estimated total additional volunteers: <span style="color: ${totalVolunteerGain < 0 ? STYLES.alertColor : STYLES.successColor}; font-weight: bold;">${totalVolunteerGain > 0 ? "+" : ""}${totalVolunteerGain}</span>
        <span style="color: ${STYLES.subtleTextColor}; font-size: 11px; margin-left: 8px;" title="Sum of all volunteer changes across nearby parkruns - indicates how many extra volunteers were needed on the day">ℹ</span>
      </p>
    `;
          summary.appendChild(summaryText);
          resultsSection.appendChild(summary);
          const downloadContainer = document.createElement("div");
          downloadContainer.style.display = "flex";
          downloadContainer.style.justifyContent = "center";
          downloadContainer.style.marginTop = "20px";
          downloadContainer.style.gap = "10px";
          downloadContainer.style.flexWrap = "wrap";
          const exportHtmlBtn = document.createElement("button");
          exportHtmlBtn.textContent = "📄 Export HTML";
          exportHtmlBtn.style.padding = "8px 16px";
          exportHtmlBtn.style.backgroundColor = STYLES.barColor;
          exportHtmlBtn.style.color = "#1c1b2a";
          exportHtmlBtn.style.border = "none";
          exportHtmlBtn.style.borderRadius = "4px";
          exportHtmlBtn.style.cursor = "pointer";
          exportHtmlBtn.style.fontWeight = "bold";
          exportHtmlBtn.style.fontSize = "14px";
          const getReportMeta = () => {
            var _a2;
            const eventInfo = getCurrentEventInfo();
            const currentParkrun = state.allParkruns.find(
              (p) => p.properties.eventname === eventInfo.eventName
            );
            const eventShortName = ((_a2 = currentParkrun == null ? void 0 : currentParkrun.properties) == null ? void 0 : _a2.EventShortName) || eventInfo.eventName;
            const cancellationDateStr = currentDate.toISOString().split("T")[0];
            return { eventShortName, cancellationDateStr };
          };
          exportHtmlBtn.addEventListener("click", async () => {
            const originalLabel = exportHtmlBtn.textContent;
            const originalDisplay = exportHtmlBtn.style.display;
            exportHtmlBtn.textContent = "Exporting...";
            exportHtmlBtn.disabled = true;
            exportHtmlBtn.style.display = "none";
            try {
              const { eventShortName, cancellationDateStr } = getReportMeta();
              const { blob, filename } = await generateReportBlob(resultsSection, {
                eventShortName,
                cancellationDateStr,
                generatedAt: (/* @__PURE__ */ new Date()).toLocaleString()
              });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = filename;
              link.click();
              setTimeout(() => URL.revokeObjectURL(url), 1e3);
              console.log("HTML export complete");
            } catch (error) {
              console.error("HTML export failed:", error);
              alert("Error exporting HTML: " + error.message);
            } finally {
              exportHtmlBtn.disabled = false;
              exportHtmlBtn.textContent = originalLabel;
              exportHtmlBtn.style.display = originalDisplay;
            }
          });
          const shareBtn = document.createElement("button");
          shareBtn.textContent = "📤 Share Report";
          shareBtn.style.padding = "8px 16px";
          shareBtn.style.backgroundColor = STYLES.lineColor;
          shareBtn.style.color = "#2b223d";
          shareBtn.style.border = "none";
          shareBtn.style.borderRadius = "4px";
          shareBtn.style.cursor = "pointer";
          shareBtn.style.fontWeight = "bold";
          shareBtn.style.fontSize = "14px";
          shareBtn.addEventListener("click", async () => {
            const originalLabel = shareBtn.textContent;
            const originalDisplay = shareBtn.style.display;
            shareBtn.textContent = "Sharing...";
            shareBtn.disabled = true;
            shareBtn.style.display = "none";
            try {
              const { eventShortName, cancellationDateStr } = getReportMeta();
              const { blob, filename } = await generateReportBlob(resultsSection, {
                eventShortName,
                cancellationDateStr,
                generatedAt: (/* @__PURE__ */ new Date()).toLocaleString()
              });
              const file = new File([blob], filename, { type: "text/html" });
              if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                  title: `parkrun Cancellation Impact - ${eventShortName}`,
                  text: `Cancellation date: ${cancellationDateStr}`,
                  files: [file]
                });
                console.log("Report shared via Web Share API");
              } else {
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1e3);
                alert(
                  "Sharing is not supported in this browser, so the HTML report was downloaded instead."
                );
              }
            } catch (error) {
              console.error("Share failed:", error);
              alert("Error sharing report: " + error.message);
            } finally {
              shareBtn.disabled = false;
              shareBtn.textContent = originalLabel;
              shareBtn.style.display = originalDisplay;
            }
          });
          downloadContainer.appendChild(exportHtmlBtn);
          downloadContainer.appendChild(shareBtn);
          resultsSection.appendChild(downloadContainer);
          resultsContainer.appendChild(resultsSection);
        }
        function showNeighbourContacts() {
          const eventInfo = getCurrentEventInfo();
          return runNeighbourContacts({
            doc: document,
            styles: STYLES,
            neighbours: findNearbyParkruns(eventInfo, state.allParkruns),
            origin: eventInfo.url,
            fetchPage: (url) => fetchContactPage(url, fetch),
            storage: localStorage,
            ttlMs: CACHE_DURATION_MS,
            copyText: (text) => navigator.clipboard.writeText(text),
            wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
            insertPanel: (element) => placeHistoryPanel(element, "parkrun-notify-neighbours")
          });
        }
        async function init() {
          const resultsTable = document.querySelector(".Results-table");
          const pageUrl = window.location.href;
          const isEventHistoryPage = pageUrl.includes("/eventhistory/");
          if (!resultsTable || !isEventHistoryPage) {
            return;
          }
          state.allParkruns = await fetchAllParkruns();
          if (isNotifyNeighboursRequested(window.location.hash)) {
            showNeighbourContacts();
            return;
          }
          renderCancellationAnalysis();
        }
        init();
      })();
      if (typeof module !== "undefined" && module.exports) {
        module.exports = {
          buildMailtoLink,
          calculateBaseline,
          calculateBearing,
          calculateDistance,
          collectNeighbourContacts,
          contactSourceColour,
          createContactCache,
          fetchContactPage,
          createContactPanel,
          detectAllEventGaps,
          detectEventGap,
          filterEventsByDateRange,
          formatContactEntry,
          getBaselineEventsBefore,
          getCancellationSaturdays,
          getMostRecentCancellationDate,
          getNotHeldLabel,
          guessContactEmail,
          isFinishersMaxUpToEvent,
          isInvalidHistoryData,
          isNotifyNeighboursRequested,
          joinContactAddresses,
          joinContactEntries,
          parseContactPage,
          parseDateString,
          resolveNeighbourContact,
          runNeighbourContacts,
          toLocalDateString
        };
      }
    }
  });
  require_parkrun_cancellation_impact_user();
})();
