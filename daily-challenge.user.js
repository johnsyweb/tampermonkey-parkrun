// ==UserScript==
// @name         parkrun Daily Challenge
// @description  Visualises unofficial Daily Challenge progress: a 5k or junior finish on every weekday, with a week strip, popups and image download.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/daily-challenge.user.js
// @grant        none
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/parkrunner/*/all*
// @match        *://www.parkrun.co.at/parkrunner/*/all*
// @match        *://www.parkrun.co.nl/parkrunner/*/all*
// @match        *://www.parkrun.co.nz/parkrunner/*/all*
// @match        *://www.parkrun.co.za/parkrunner/*/all*
// @match        *://www.parkrun.com.au/parkrunner/*/all*
// @match        *://www.parkrun.com.de/parkrunner/*/all*
// @match        *://www.parkrun.dk/parkrunner/*/all*
// @match        *://www.parkrun.fi/parkrunner/*/all*
// @match        *://www.parkrun.fr/parkrunner/*/all*
// @match        *://www.parkrun.ie/parkrunner/*/all*
// @match        *://www.parkrun.it/parkrunner/*/all*
// @match        *://www.parkrun.jp/parkrunner/*/all*
// @match        *://www.parkrun.lt/parkrunner/*/all*
// @match        *://www.parkrun.my/parkrunner/*/all*
// @match        *://www.parkrun.no/parkrunner/*/all*
// @match        *://www.parkrun.org.uk/parkrunner/*/all*
// @match        *://www.parkrun.pl/parkrunner/*/all*
// @match        *://www.parkrun.se/parkrunner/*/all*
// @match        *://www.parkrun.sg/parkrunner/*/all*
// @match        *://www.parkrun.us/parkrunner/*/all*
// @namespace    http://tampermonkey.net/
// @require      https://html2canvas.hertzen.com/dist/html2canvas.min.js
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/daily-challenge.user.js
// @version      0.2.1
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

  // lib/save-chart-image.js
  var require_save_chart_image = __commonJS({
    "lib/save-chart-image.js"(exports, module) {
      var SAVE_BUTTON_BUSY_LABEL = "Saving…";
      var SAVE_BUTTON_BUSY_CLASS = "parkrun-save-chart-busy";
      var SAVE_PROGRESS_STYLE_ID = "parkrun-save-chart-progress-style";
      var SAVE_CONTROLS_DATASET_KEY = "saveChartControls";
      function markSaveChartControls(element) {
        element.dataset[SAVE_CONTROLS_DATASET_KEY] = "true";
      }
      function ensureSaveProgressStyles() {
        if (document.getElementById(SAVE_PROGRESS_STYLE_ID)) {
          return;
        }
        const style = document.createElement("style");
        style.id = SAVE_PROGRESS_STYLE_ID;
        style.textContent = `
    @keyframes parkrun-save-chart-progress {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .${SAVE_BUTTON_BUSY_CLASS} {
      position: relative;
      overflow: hidden;
    }
    .${SAVE_BUTTON_BUSY_CLASS}::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(43, 34, 61, 0.35),
        transparent
      );
      animation: parkrun-save-chart-progress 1s linear infinite;
    }
  `;
        document.head.appendChild(style);
      }
      function idleSaveButtonLabel(button) {
        if (!button.dataset.saveChartIdleLabel) {
          button.dataset.saveChartIdleLabel = button.textContent;
        }
        return button.dataset.saveChartIdleLabel;
      }
      function setSaveButtonBusy(button, busy) {
        ensureSaveProgressStyles();
        const idleLabel = idleSaveButtonLabel(button);
        button.setAttribute("aria-busy", busy ? "true" : "false");
        button.classList.toggle(SAVE_BUTTON_BUSY_CLASS, busy);
        button.textContent = busy ? SAVE_BUTTON_BUSY_LABEL : idleLabel;
        button.style.cursor = busy ? "progress" : "pointer";
      }
      function shouldIgnoreCaptureElement(element, container) {
        return !(container.contains(element) || element.contains(container));
      }
      function hideSaveControlsInClone(clonedContainer) {
        clonedContainer.querySelectorAll("[data-save-chart-controls]").forEach((controls) => {
          controls.hidden = true;
        });
      }
      function waitForNextPaint() {
        return new Promise((resolve) => {
          let finished = false;
          const finish = () => {
            if (finished) {
              return;
            }
            finished = true;
            resolve();
          };
          requestAnimationFrame(() => {
            requestAnimationFrame(finish);
          });
          setTimeout(finish, 32);
        });
      }
      function downloadChartImage(renderedCanvas, filename) {
        const link = document.createElement("a");
        link.download = filename;
        link.href = renderedCanvas.toDataURL("image/png");
        link.click();
      }
      async function saveChartImage({ container, button, filename, backgroundColor }) {
        if (button.getAttribute("aria-busy") === "true") {
          return;
        }
        setSaveButtonBusy(button, true);
        try {
          await waitForNextPaint();
          const renderedCanvas = await html2canvas(container, {
            backgroundColor,
            scale: 2,
            logging: false,
            allowTaint: true,
            useCORS: true,
            ignoreElements: (element) => shouldIgnoreCaptureElement(element, container),
            onclone: (_clonedDocument, clonedContainer) => hideSaveControlsInClone(clonedContainer)
          });
          downloadChartImage(renderedCanvas, filename);
        } finally {
          setSaveButtonBusy(button, false);
        }
      }
      module.exports = {
        markSaveChartControls,
        saveChartImage
      };
    }
  });

  // src/daily-challenge.user.js
  var require_daily_challenge_user = __commonJS({
    "src/daily-challenge.user.js"(exports, module) {
      (function() {
        "use strict";
        const { attachPanel, findInsertionPoint } = require_panel_host();
        const { markSaveChartControls, saveChartImage } = require_save_chart_image();
        const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        const JS_WEEKDAYS = [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ];
        const HINT = "Monday to Friday usually come from Christmas Day, New Year’s Day, and national special days. Sunday can come from junior parkrun or a Sunday 5k. Junior parkrun finishes are for eligible 4–14 year olds only.";
        const COMPLETED_COLOUR = "#FFA300";
        const MISSING_COLOUR = "#008080";
        const PANEL_COLOUR = "#2b223d";
        function parseDateDdMmYyyy(dateStr) {
          const [day, month, year] = dateStr.split("/").map((value) => parseInt(value, 10));
          return new Date(year, month - 1, day);
        }
        function slashDateParts(dateStr) {
          const match = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(dateStr);
          if (!match) return null;
          return {
            first: parseInt(match[1], 10),
            second: parseInt(match[2], 10),
            year: parseInt(match[3], 10)
          };
        }
        function fullYear(year) {
          if (year >= 100) return year;
          return year + (year < 50 ? 2e3 : 1900);
        }
        function inferDateOrder(dates) {
          for (const date of dates) {
            const parts = slashDateParts(date);
            if (!parts) continue;
            if (parts.first > 12) return "dmy";
            if (parts.second > 12) return "mdy";
          }
          return "dmy";
        }
        function parseSlashDate(dateStr, order) {
          const parts = slashDateParts(dateStr);
          if (!parts) return null;
          const day = order === "mdy" ? parts.second : parts.first;
          const month = order === "mdy" ? parts.first : parts.second;
          if (month < 1 || month > 12 || day < 1 || day > 31) return null;
          return new Date(fullYear(parts.year), month - 1, day);
        }
        function weekdayNameFromDate(dateStr) {
          return JS_WEEKDAYS[parseDateDdMmYyyy(dateStr).getDay()];
        }
        function weekdayNameFromParsedDate(parsedDate) {
          return JS_WEEKDAYS[parsedDate.getDay()];
        }
        function isJuniorFinish(eventName, eventUrl) {
          return /junior/i.test(eventName) || /juniors/i.test(eventUrl || "");
        }
        function findResultsTable() {
          const tables = document.querySelectorAll("#results");
          return tables[tables.length - 1];
        }
        function ensureWeekdayStyles() {
          if (document.getElementById("daily-challenge-weekday-style")) return;
          const style = document.createElement("style");
          style.id = "daily-challenge-weekday-style";
          style.textContent = '.daily-challenge-weekday::after{content:" (" attr(data-daily-weekday) ")";white-space:nowrap;}';
          document.head.appendChild(style);
        }
        function readFinishDate(dateCell) {
          return (dateCell.querySelector(".format-date") || dateCell).textContent.trim();
        }
        function annotateDateCell(dateCell, date, parsedDate) {
          const weekday = weekdayNameFromParsedDate(parsedDate);
          const target = dateCell.querySelector("a") || dateCell;
          target.classList.add("daily-challenge-weekday");
          target.dataset.dailyWeekday = weekday;
          target.setAttribute("aria-label", `${date}, ${weekday}`);
        }
        function finishFromRow(row, order) {
          var _a, _b;
          const cells = row.querySelectorAll("td");
          if (cells.length < 2) return null;
          const eventName = cells[0].textContent.trim();
          const date = readFinishDate(cells[1]);
          const parsedDate = parseSlashDate(date, order);
          if (!eventName || !parsedDate) return null;
          annotateDateCell(cells[1], date, parsedDate);
          const eventUrl = ((_a = cells[0].querySelector("a")) == null ? void 0 : _a.href) || "";
          const eventNumber = ((_b = cells[2]) == null ? void 0 : _b.textContent.trim()) || "";
          return {
            eventName,
            date,
            eventNumber,
            junior: isJuniorFinish(eventName, eventUrl)
          };
        }
        function extractFinishes(table) {
          const rows = Array.from(table.querySelectorAll("tr"));
          const order = inferDateOrder(
            rows.map((row) => {
              const cells = row.querySelectorAll("td");
              return cells.length >= 2 ? readFinishDate(cells[1]) : "";
            })
          );
          return rows.map((row) => finishFromRow(row, order)).filter(Boolean).sort((left, right) => parseSlashDate(left.date, order) - parseSlashDate(right.date, order));
        }
        function emptyDays() {
          return WEEKDAYS.reduce((days, weekday) => {
            days[weekday] = { first: null, finishes: [] };
            return days;
          }, {});
        }
        function completionEventLabel(finish) {
          return finish.eventNumber ? `${finish.eventName} # ${finish.eventNumber}` : finish.eventName;
        }
        function calculateDailyChallenge(finishes) {
          const days = emptyDays();
          let completionFinish = null;
          const order = inferDateOrder(finishes.map((finish) => finish.date));
          finishes.forEach((finish) => {
            const weekday = weekdayNameFromParsedDate(parseSlashDate(finish.date, order));
            days[weekday].finishes.push(finish);
            if (!days[weekday].first) {
              days[weekday].first = finish;
            }
            if (!completionFinish && WEEKDAYS.every((day) => days[day].first)) {
              completionFinish = finish;
            }
          });
          const completedCount = WEEKDAYS.filter((day) => days[day].first).length;
          const fullWeeks = Math.min(...WEEKDAYS.map((day) => days[day].finishes.length));
          return {
            days,
            completedCount,
            fullWeeks,
            dateOfCompletion: completionFinish ? completionFinish.date : null,
            completionEvent: completionFinish ? completionEventLabel(completionFinish) : null,
            totalFinishes: finishes.length
          };
        }
        function popupFinishesForDay(finishes, fullWeeks) {
          const limit = Math.max(fullWeeks, 1);
          return {
            shown: finishes.slice(0, limit),
            remaining: Math.max(0, finishes.length - limit)
          };
        }
        function isMobileViewport() {
          return window.innerWidth < 768;
        }
        function createDailyContainer(data) {
          const mobile = isMobileViewport();
          const container = document.createElement("div");
          container.className = "parkrun-daily-container";
          container.id = "daily-challenge-display";
          container.style.width = "100%";
          container.style.maxWidth = "800px";
          container.style.margin = mobile ? "10px auto" : "20px auto";
          container.style.padding = mobile ? "10px" : "20px";
          container.style.backgroundColor = PANEL_COLOUR;
          container.style.borderRadius = "8px";
          container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
          container.style.color = "#e0e0e0";
          container.style.textAlign = "center";
          container.appendChild(createHeading(mobile));
          container.appendChild(createStats(data, mobile));
          container.appendChild(createHint(mobile));
          container.appendChild(createWeekStrip(data, mobile));
          addDownloadButton(container, mobile);
          return container;
        }
        function createHeading(mobile) {
          const heading = document.createElement("h3");
          heading.textContent = "Daily Challenge";
          heading.style.marginBottom = mobile ? "10px" : "15px";
          heading.style.color = COMPLETED_COLOUR;
          heading.style.fontSize = mobile ? "1.1em" : "1.3em";
          return heading;
        }
        function createStats(data, mobile) {
          const stats = document.createElement("div");
          const completed = document.createElement("div");
          completed.style.fontSize = mobile ? "1em" : "1.2em";
          completed.style.marginBottom = "8px";
          const completedStrong = document.createElement("strong");
          completedStrong.textContent = `${data.completedCount} of 7`;
          completed.appendChild(completedStrong);
          completed.appendChild(document.createTextNode(" days completed"));
          stats.appendChild(completed);
          const finishes = document.createElement("div");
          finishes.style.fontSize = mobile ? "0.9em" : "1em";
          finishes.textContent = `After ${data.totalFinishes} finishes`;
          stats.appendChild(finishes);
          if (data.dateOfCompletion) {
            const completedOn = document.createElement("div");
            completedOn.style.fontSize = mobile ? "0.9em" : "1em";
            completedOn.style.marginTop = "8px";
            completedOn.textContent = `📅 Daily completed on ${data.dateOfCompletion} (${data.completionEvent})`;
            stats.appendChild(completedOn);
          }
          return stats;
        }
        function createHint(mobile) {
          const hint = document.createElement("p");
          hint.textContent = HINT;
          hint.style.fontSize = mobile ? "0.85em" : "0.9em";
          hint.style.color = "#cccccc";
          hint.style.margin = "12px 0 0";
          hint.style.lineHeight = "1.4";
          return hint;
        }
        function createWeekStrip(data, mobile) {
          const strip = document.createElement("div");
          strip.style.display = "grid";
          strip.style.gridTemplateColumns = mobile ? "1fr" : "repeat(7, 1fr)";
          strip.style.gap = mobile ? "8px" : "10px";
          strip.style.marginTop = mobile ? "10px" : "20px";
          WEEKDAYS.forEach((weekday) => {
            strip.appendChild(createDayCell(weekday, data, mobile));
          });
          return strip;
        }
        function createDayCell(weekday, data, mobile) {
          const day = data.days[weekday];
          const completed = Boolean(day.first);
          const cell = document.createElement(completed ? "button" : "div");
          cell.style.border = "1px solid #666";
          cell.style.borderRadius = "4px";
          cell.style.backgroundColor = completed ? COMPLETED_COLOUR : MISSING_COLOUR;
          cell.style.color = "#fff";
          cell.style.padding = mobile ? "8px" : "10px";
          cell.style.textAlign = "left";
          cell.style.minHeight = mobile ? "auto" : "110px";
          cell.style.font = "inherit";
          const name = document.createElement("div");
          name.textContent = weekday;
          name.style.fontWeight = "bold";
          name.style.marginBottom = "6px";
          cell.appendChild(name);
          if (!completed) {
            const needed = document.createElement("div");
            needed.textContent = "Needed";
            cell.appendChild(needed);
            return cell;
          }
          const eventName = document.createElement("div");
          eventName.textContent = day.first.eventName;
          eventName.style.fontSize = mobile ? "0.9em" : "0.8em";
          cell.appendChild(eventName);
          const date = document.createElement("div");
          date.textContent = day.first.date;
          date.style.fontSize = mobile ? "0.85em" : "0.75em";
          cell.appendChild(date);
          cell.type = "button";
          cell.style.cursor = "pointer";
          cell.setAttribute(
            "aria-label",
            `${weekday}, first finish ${day.first.eventName} on ${day.first.date}`
          );
          cell.addEventListener("click", () => {
            openDayPopup(weekday, day.finishes, data.fullWeeks, cell);
          });
          return cell;
        }
        function openDayPopup(weekday, finishes, fullWeeks, trigger) {
          closeDayPopup();
          const overlay = document.createElement("div");
          overlay.id = "daily-challenge-overlay";
          overlay.style.position = "fixed";
          overlay.style.inset = "0";
          overlay.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
          overlay.style.zIndex = "999";
          const popup = document.createElement("div");
          popup.id = "daily-challenge-popup";
          popup.setAttribute("role", "dialog");
          popup.setAttribute("aria-modal", "true");
          popup.setAttribute("aria-labelledby", "daily-challenge-popup-title");
          popup.style.position = "fixed";
          popup.style.top = "50%";
          popup.style.left = "50%";
          popup.style.transform = "translate(-50%, -50%)";
          popup.style.backgroundColor = PANEL_COLOUR;
          popup.style.color = "#fff";
          popup.style.padding = "20px";
          popup.style.borderRadius = "8px";
          popup.style.zIndex = "1000";
          popup.style.maxWidth = "90%";
          popup.style.maxHeight = "80%";
          popup.style.overflowY = "auto";
          popup.style.minWidth = "240px";
          const title = document.createElement("h4");
          title.id = "daily-challenge-popup-title";
          title.textContent = weekday;
          title.style.margin = "0 0 10px";
          title.style.color = COMPLETED_COLOUR;
          popup.appendChild(title);
          const popupFinishes = popupFinishesForDay(finishes, fullWeeks);
          popupFinishes.shown.forEach((finish) => {
            popup.appendChild(createPopupFinish(finish));
          });
          if (popupFinishes.remaining > 0) {
            const more = document.createElement("p");
            more.textContent = `and ${popupFinishes.remaining} more`;
            more.style.margin = "10px 0 0";
            popup.appendChild(more);
          }
          const closeBtn = document.createElement("button");
          closeBtn.type = "button";
          closeBtn.textContent = "Close";
          closeBtn.style.marginTop = "15px";
          closeBtn.style.padding = "6px 12px";
          closeBtn.style.backgroundColor = COMPLETED_COLOUR;
          closeBtn.style.color = PANEL_COLOUR;
          closeBtn.style.border = "none";
          closeBtn.style.borderRadius = "4px";
          closeBtn.style.cursor = "pointer";
          closeBtn.style.fontWeight = "bold";
          popup.appendChild(closeBtn);
          function close() {
            closeDayPopup();
            trigger.focus();
          }
          overlay.addEventListener("click", close);
          closeBtn.addEventListener("click", close);
          overlay.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              close();
            }
          });
          popup.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              close();
            }
          });
          document.body.appendChild(overlay);
          document.body.appendChild(popup);
          closeBtn.focus();
        }
        function createPopupFinish(finish) {
          const entry = document.createElement("div");
          entry.style.marginBottom = "10px";
          const eventName = document.createElement("strong");
          eventName.textContent = finish.eventName;
          const date = document.createElement("div");
          date.textContent = finish.date;
          date.style.fontSize = "0.9em";
          entry.appendChild(eventName);
          entry.appendChild(date);
          return entry;
        }
        function closeDayPopup() {
          var _a, _b;
          (_a = document.getElementById("daily-challenge-overlay")) == null ? void 0 : _a.remove();
          (_b = document.getElementById("daily-challenge-popup")) == null ? void 0 : _b.remove();
        }
        function addDownloadButton(container, mobile) {
          const btnContainer = document.createElement("div");
          btnContainer.style.marginTop = mobile ? "10px" : "15px";
          btnContainer.id = "daily-download-btn-container";
          const downloadBtn = document.createElement("button");
          downloadBtn.type = "button";
          downloadBtn.textContent = "Save as Image";
          downloadBtn.style.padding = mobile ? "6px 12px" : "8px 15px";
          downloadBtn.style.backgroundColor = COMPLETED_COLOUR;
          downloadBtn.style.color = PANEL_COLOUR;
          downloadBtn.style.border = "none";
          downloadBtn.style.borderRadius = "4px";
          downloadBtn.style.cursor = "pointer";
          downloadBtn.style.fontWeight = "bold";
          downloadBtn.style.fontSize = mobile ? "0.9em" : "1em";
          markSaveChartControls(btnContainer);
          downloadBtn.addEventListener("click", function() {
            const timestamp = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
            const parkrunnerId = window.location.pathname.split("/")[2] || "parkrunner";
            saveChartImage({
              container,
              button: downloadBtn,
              filename: `daily-challenge-${parkrunnerId}-${timestamp}.png`,
              backgroundColor: PANEL_COLOUR
            });
          });
          btnContainer.appendChild(downloadBtn);
          container.appendChild(btnContainer);
        }
        function initDailyChallenge() {
          const resultsTable = findResultsTable();
          if (!resultsTable) return;
          ensureWeekdayStyles();
          const data = calculateDailyChallenge(extractFinishes(resultsTable));
          attachPanel(createDailyContainer(data), {
            id: "daily-challenge-display",
            label: "Daily",
            insertionPoint: findInsertionPoint(),
            storageKey: "parkrun-all-results-selected-panel"
          });
        }
        if (typeof module !== "undefined" && module.exports && typeof globalThis !== "undefined" && globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
          module.exports = {
            calculateDailyChallenge,
            extractFinishes,
            findResultsTable,
            initDailyChallenge,
            parseDateDdMmYyyy,
            popupFinishesForDay,
            weekdayNameFromDate
          };
        } else {
          initDailyChallenge();
        }
      })();
    }
  });
  require_daily_challenge_user();
})();
