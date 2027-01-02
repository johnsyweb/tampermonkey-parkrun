// ==UserScript==
// @name         parkrun Stopwatch Bingo
// @description  Visualises a parkrunner's progress on the stopwatch bingo challenge: collect every finish-time second from 00 to 59. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/stopwatch-bingo.user.js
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
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/stopwatch-bingo.user.js
// @version      1.3.2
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

  // src/stopwatch-bingo.user.js
  var require_stopwatch_bingo_user = __commonJS({
    "src/stopwatch-bingo.user.js"(exports, module) {
      (function() {
        "use strict";
        const { attachPanel, findInsertionPoint } = require_panel_host();
        const { markSaveChartControls, saveChartImage } = require_save_chart_image();
        const STYLES = {
          backgroundColor: "#2b223d",
          clockBorderColor: "#FFA300",
          clockFaceColor: "#333",
          completedColor: "#FFA300",
          textColor: "#e0e0e0",
          subtleTextColor: "#cccccc"
        };
        function findResultsTable() {
          const tables = document.querySelectorAll("#results");
          return tables[tables.length - 1];
        }
        function extractFinishTimes(table) {
          const seconds = {};
          const timeData = {};
          let collectedCount = 0;
          let totalParkruns = 0;
          let firstCompleteEvent = null;
          let dateOfCompletion = null;
          const rows = table.querySelectorAll("tr");
          const allResults = [];
          rows.forEach((row) => {
            const cells = row.querySelectorAll("td");
            if (cells.length < 5) return;
            const eventName = cells[0].textContent.trim();
            const date = cells[1].textContent.trim();
            const eventNumber = cells[2].textContent.trim();
            const time = cells[4].textContent.trim();
            if (!time || !eventNumber || !date || !eventName) return;
            const event = `${eventName} # ${eventNumber}`;
            let secondValue;
            const hourMatch = time.match(/(\d+):(\d+):(\d+)/);
            if (hourMatch) {
              secondValue = parseInt(hourMatch[3], 10);
            } else {
              const minuteMatch = time.match(/(\d+):(\d+)/);
              if (!minuteMatch) return;
              secondValue = parseInt(minuteMatch[2], 10);
            }
            allResults.push({
              secondValue,
              date,
              event,
              time
            });
          });
          const reversedResults = allResults.reverse();
          for (let i = 0; i < reversedResults.length; i++) {
            const result = reversedResults[i];
            const { secondValue, date, event, time } = result;
            totalParkruns++;
            if (!(secondValue in seconds)) {
              seconds[secondValue] = {
                date,
                event,
                time
              };
              collectedCount++;
              if (collectedCount === 60 && !dateOfCompletion) {
                dateOfCompletion = date;
                firstCompleteEvent = event;
                timeData[secondValue] = [{ date, event, time }];
                break;
              }
            }
            if (!timeData[secondValue]) {
              timeData[secondValue] = [];
            }
            timeData[secondValue].push({
              date,
              event,
              time
            });
          }
          return {
            seconds,
            timeData,
            collectedCount,
            totalParkruns,
            dateOfCompletion,
            firstCompleteEvent
          };
        }
        function createClockContainer(title) {
          const container = document.createElement("div");
          if (!container.id) container.id = "stopwatchBingoContainer";
          container.className = "parkrun-bingo-container";
          container.style.width = "100%";
          container.style.maxWidth = "800px";
          container.style.margin = "20px auto";
          container.style.padding = window.innerWidth < 768 ? "10px" : "20px";
          container.style.backgroundColor = STYLES.backgroundColor;
          container.style.borderRadius = "8px";
          container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
          container.style.textAlign = "center";
          const heading = document.createElement("h3");
          heading.textContent = title;
          heading.style.marginBottom = "15px";
          heading.style.color = STYLES.clockBorderColor;
          heading.style.fontSize = window.innerWidth < 768 ? "1.1em" : "1.3em";
          container.appendChild(heading);
          return container;
        }
        function createBingoClock(data) {
          const container = createClockContainer("Stopwatch Bingo Challenge");
          const isMobile = window.innerWidth < 768;
          const statsContainer = document.createElement("div");
          statsContainer.style.marginBottom = isMobile ? "10px" : "20px";
          statsContainer.style.color = STYLES.textColor;
          const statsFontSize = isMobile ? "1em" : "1.2em";
          const completionFontSize = isMobile ? "0.95em" : "1.1em";
          let statsText = `<div style="font-size: ${statsFontSize}; margin-bottom: 10px;"><strong>${data.collectedCount} of 60</strong> seconds collected</div>`;
          statsText += `<div style="font-size: ${isMobile ? "0.9em" : "1em"};">After ${data.totalParkruns} parkruns</div>`;
          if (data.dateOfCompletion) {
            statsText += `<div style="margin-top: 10px; font-size: ${completionFontSize};">🏆 Bingo completed on ${data.dateOfCompletion} (${data.firstCompleteEvent})</div>`;
          }
          statsContainer.innerHTML = statsText;
          container.appendChild(statsContainer);
          const baseSize = isMobile ? Math.min(320, window.innerWidth - 40) : 500;
          const scale = baseSize / 500;
          const clockContainer = document.createElement("div");
          clockContainer.style.position = "relative";
          clockContainer.style.width = `${baseSize}px`;
          clockContainer.style.height = `${baseSize}px`;
          clockContainer.style.margin = "0 auto";
          clockContainer.style.borderRadius = "50%";
          clockContainer.style.border = `${Math.round(10 * scale)}px solid ${STYLES.clockBorderColor}`;
          clockContainer.style.backgroundColor = STYLES.clockFaceColor;
          clockContainer.style.boxSizing = "content-box";
          let maxOccurrences = 1;
          for (let i = 0; i < 60; i++) {
            const occ = data.timeData[i] ? data.timeData[i].length : 0;
            if (occ > maxOccurrences) maxOccurrences = occ;
          }
          for (let i = 0; i < 60; i++) {
            const hasSecond = i in data.seconds;
            if (!hasSecond) continue;
            const occurrences = data.timeData[i] ? data.timeData[i].length : 0;
            const startAngle = ((i - 0.4) / 60 * 360 - 90) * (Math.PI / 180);
            const endAngle = ((i + 0.4) / 60 * 360 - 90) * (Math.PI / 180);
            const segment = document.createElement("div");
            segment.style.position = "absolute";
            segment.style.top = "0";
            segment.style.left = "0";
            segment.style.width = "100%";
            segment.style.height = "100%";
            segment.style.pointerEvents = "none";
            const maxRadius = 220 * scale;
            const innerHoleRadius = 50 * scale;
            const centerX = baseSize / 2;
            const centerY = baseSize / 2;
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("width", "100%");
            svg.setAttribute("height", "100%");
            svg.style.position = "absolute";
            svg.style.top = "0";
            svg.style.left = "0";
            svg.style.zIndex = "1";
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            const ringSpan = maxRadius - innerHoleRadius;
            const outerRadius = innerHoleRadius + Math.max(0, Math.round(occurrences / maxOccurrences * ringSpan));
            const innerStartX = centerX + innerHoleRadius * Math.cos(startAngle);
            const innerStartY = centerY + innerHoleRadius * Math.sin(startAngle);
            const outerStartX = centerX + outerRadius * Math.cos(startAngle);
            const outerStartY = centerY + outerRadius * Math.sin(startAngle);
            const outerEndX = centerX + outerRadius * Math.cos(endAngle);
            const outerEndY = centerY + outerRadius * Math.sin(endAngle);
            const innerEndX = centerX + innerHoleRadius * Math.cos(endAngle);
            const innerEndY = centerY + innerHoleRadius * Math.sin(endAngle);
            const pathData = [
              `M ${innerStartX},${innerStartY}`,
              `L ${outerStartX},${outerStartY}`,
              `A ${outerRadius},${outerRadius} 0 0,1 ${outerEndX},${outerEndY}`,
              `L ${innerEndX},${innerEndY}`,
              `A ${innerHoleRadius},${innerHoleRadius} 0 0,0 ${innerStartX},${innerStartY}`,
              "Z"
            ].join(" ");
            path.setAttribute("d", pathData);
            path.setAttribute("fill", STYLES.completedColor);
            path.setAttribute("opacity", "1");
            path.setAttribute(
              "title",
              `${i.toString().padStart(2, "0")} Seconds - ${occurrences} ${occurrences === 1 ? "Time" : "Times"}`
            );
            path.style.cursor = "pointer";
            path.style.pointerEvents = "auto";
            path.addEventListener("click", () => {
              showSecondDetails(i, data.timeData[i]);
            });
            svg.appendChild(path);
            segment.appendChild(svg);
            clockContainer.appendChild(segment);
          }
          const indexSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          indexSvg.setAttribute("width", "100%");
          indexSvg.setAttribute("height", "100%");
          indexSvg.style.position = "absolute";
          indexSvg.style.top = "0";
          indexSvg.style.left = "0";
          indexSvg.style.pointerEvents = "none";
          indexSvg.style.zIndex = "2";
          for (let i = 0; i < 60; i += 5) {
            const angle = i / 60 * 360 - 90;
            const radians = angle * (Math.PI / 180);
            const indexOuterRadius = 245 * scale;
            const indexInnerRadius = (i % 15 === 0 ? 210 : 225) * scale;
            const centerX = baseSize / 2;
            const centerY = baseSize / 2;
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", centerX + indexInnerRadius * Math.cos(radians));
            line.setAttribute("y1", centerY + indexInnerRadius * Math.sin(radians));
            line.setAttribute("x2", centerX + indexOuterRadius * Math.cos(radians));
            line.setAttribute("y2", centerY + indexOuterRadius * Math.sin(radians));
            line.setAttribute("stroke", STYLES.textColor);
            line.setAttribute("stroke-width", (i % 15 === 0 ? 3 : 2) * scale);
            indexSvg.appendChild(line);
            const textRadius = indexInnerRadius - (i % 15 === 0 ? 25 : 20) * scale;
            const textX = centerX + textRadius * Math.cos(radians);
            const textY = centerY + textRadius * Math.sin(radians);
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", textX);
            text.setAttribute("y", textY);
            text.setAttribute("fill", STYLES.textColor);
            text.setAttribute("font-size", `${(i % 15 === 0 ? 16 : 14) * scale}px`);
            text.setAttribute("font-weight", "bold");
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("dominant-baseline", "middle");
            text.textContent = i.toString();
            indexSvg.appendChild(text);
          }
          clockContainer.appendChild(indexSvg);
          const clockCenter = document.createElement("div");
          clockCenter.style.position = "absolute";
          clockCenter.style.top = "50%";
          clockCenter.style.left = "50%";
          clockCenter.style.transform = "translate(-50%, -50%)";
          clockCenter.style.width = `${100 * scale}px`;
          clockCenter.style.height = `${100 * scale}px`;
          clockCenter.style.borderRadius = "50%";
          clockCenter.style.backgroundColor = STYLES.clockBorderColor;
          clockCenter.style.display = "flex";
          clockCenter.style.justifyContent = "center";
          clockCenter.style.alignItems = "center";
          clockCenter.style.color = STYLES.backgroundColor;
          clockCenter.style.fontWeight = "bold";
          clockCenter.style.fontSize = `${20 * scale}px`;
          clockCenter.style.zIndex = "3";
          clockCenter.textContent = `${Math.round(data.collectedCount / 60 * 100)}%`;
          clockContainer.appendChild(clockCenter);
          container.appendChild(clockContainer);
          addDownloadButton(container);
          const explanation = document.createElement("div");
          explanation.style.marginTop = isMobile ? "10px" : "20px";
          explanation.style.color = STYLES.subtleTextColor;
          explanation.style.fontSize = isMobile ? "0.8em" : "0.9em";
          explanation.style.padding = isMobile ? "0 5px" : "0";
          explanation.innerHTML = "Stopwatch Bingo: collect finish times with every second from 00-59.<br>Orange segments show seconds you've collected. Segment length indicates frequency.<br>Click on any segment to see details.";
          container.appendChild(explanation);
          return container;
        }
        function addDownloadButton(container) {
          const isMobile = window.innerWidth < 768;
          const btnContainer = document.createElement("div");
          btnContainer.style.marginTop = isMobile ? "10px" : "15px";
          btnContainer.id = "bingo-download-btn-container";
          const downloadBtn = document.createElement("button");
          downloadBtn.textContent = "💾 Save as Image";
          downloadBtn.style.padding = isMobile ? "6px 12px" : "8px 15px";
          downloadBtn.style.backgroundColor = STYLES.clockBorderColor;
          downloadBtn.style.color = STYLES.backgroundColor;
          downloadBtn.style.border = "none";
          downloadBtn.style.borderRadius = "4px";
          downloadBtn.style.cursor = "pointer";
          downloadBtn.style.fontWeight = "bold";
          downloadBtn.style.fontSize = isMobile ? "0.9em" : "1em";
          downloadBtn.addEventListener("mouseover", function() {
            this.style.backgroundColor = "#e59200";
          });
          downloadBtn.addEventListener("mouseout", function() {
            this.style.backgroundColor = STYLES.clockBorderColor;
          });
          markSaveChartControls(btnContainer);
          downloadBtn.addEventListener("click", function() {
            const timestamp = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
            const parkrunnerId = window.location.pathname.split("/")[2] || "parkrunner";
            saveChartImage({
              container,
              button: downloadBtn,
              filename: `stopwatch-bingo-${parkrunnerId}-${timestamp}.png`,
              backgroundColor: STYLES.backgroundColor
            });
          });
          btnContainer.appendChild(downloadBtn);
          container.appendChild(btnContainer);
        }
        function showSecondDetails(second, times) {
          const existingPopup = document.getElementById("second-details-popup");
          if (existingPopup) {
            existingPopup.remove();
          }
          const popup = document.createElement("div");
          popup.id = "second-details-popup";
          popup.style.position = "fixed";
          popup.style.top = "50%";
          popup.style.left = "50%";
          popup.style.transform = "translate(-50%, -50%)";
          popup.style.width = "400px";
          popup.style.maxHeight = "500px";
          popup.style.overflowY = "auto";
          popup.style.backgroundColor = STYLES.backgroundColor;
          popup.style.borderRadius = "8px";
          popup.style.padding = "20px";
          popup.style.boxShadow = "0 0 20px rgba(0, 0, 0, 0.5)";
          popup.style.zIndex = "1000";
          popup.style.color = STYLES.textColor;
          const closeBtn = document.createElement("div");
          closeBtn.textContent = "✕";
          closeBtn.style.position = "absolute";
          closeBtn.style.top = "10px";
          closeBtn.style.right = "15px";
          closeBtn.style.fontSize = "20px";
          closeBtn.style.cursor = "pointer";
          closeBtn.addEventListener("click", () => popup.remove());
          popup.appendChild(closeBtn);
          const title = document.createElement("h3");
          title.textContent = `${second.toString().padStart(2, "0")} Seconds - ${times.length} Times`;
          title.style.marginBottom = "15px";
          title.style.color = STYLES.clockBorderColor;
          popup.appendChild(title);
          const table = document.createElement("table");
          table.style.width = "100%";
          table.style.borderCollapse = "collapse";
          table.style.marginTop = "10px";
          const thead = document.createElement("thead");
          const headers = [
            { title: "Date", align: "left" },
            { title: "Event", align: "left" },
            { title: "Time", align: "left" }
          ];
          const headerRow = document.createElement("tr");
          headers.forEach((header) => {
            const th = document.createElement("th");
            th.textContent = header.title;
            th.style.textAlign = header.align;
            th.style.padding = "8px";
            th.style.borderBottom = "1px solid #555";
            headerRow.appendChild(th);
          });
          thead.appendChild(headerRow);
          table.appendChild(thead);
          const tbody = document.createElement("tbody");
          times.forEach((time, index) => {
            const row = document.createElement("tr");
            row.style.backgroundColor = index === 0 ? "rgba(255, 163, 0, 0.2)" : "transparent";
            const cells = [{ content: time.date }, { content: time.event }, { content: time.time }].map(
              (cell) => `<td style="padding: 8px; border-bottom: 1px solid #444;">${cell.content}</td>`
            ).join("");
            row.innerHTML = cells;
            tbody.appendChild(row);
          });
          table.appendChild(tbody);
          popup.appendChild(table);
          document.body.appendChild(popup);
          const backdrop = document.createElement("div");
          backdrop.style.position = "fixed";
          backdrop.style.top = "0";
          backdrop.style.left = "0";
          backdrop.style.width = "100%";
          backdrop.style.height = "100%";
          backdrop.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
          backdrop.style.zIndex = "999";
          backdrop.addEventListener("click", () => {
            popup.remove();
            backdrop.remove();
          });
          document.body.appendChild(backdrop);
        }
        function initStopwatchBingo() {
          const resultsTable = document.querySelector("#results");
          if (!resultsTable) {
            console.log("Results table not found");
            return;
          }
          const pageTitle = document.querySelector("h2");
          if (!pageTitle) return;
          const table = findResultsTable();
          const data = extractFinishTimes(table);
          const clockContainer = createBingoClock(data);
          attachPanel(clockContainer, {
            id: "stopwatchBingoContainer",
            label: "Stopwatch",
            insertionPoint: findInsertionPoint(),
            storageKey: "parkrun-all-results-selected-panel"
          });
        }
        if (typeof module !== "undefined" && module.exports && typeof globalThis !== "undefined" && globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
          module.exports = {
            findResultsTable,
            extractFinishTimes
          };
        } else {
          initStopwatchBingo();
        }
      })();
    }
  });
  require_stopwatch_bingo_user();
})();
