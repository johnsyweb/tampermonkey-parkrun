// ==UserScript==
// @name         parkrun Position Bingo Challenge
// @description  Tracks progress on the unofficial parkrun position bingo challenge (last two digits of position) with a 10x10 grid visualization and detailed event info.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/position-bingo.user.js
// @grant        none
// @homepage     https://www.johnsy.com/tampermonkey-parkrun//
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
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/position-bingo.user.js
// @version      1.3.3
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

  // src/position-bingo.user.js
  (function() {
    "use strict";
    const { attachPanel, findInsertionPoint } = require_panel_host();
    const { markSaveChartControls, saveChartImage } = require_save_chart_image();
    const GRID_SIZE = 100;
    function getResponsiveConfig() {
      const mobileConfig = {
        isMobile: true,
        container: {
          padding: "10px",
          marginTop: "10px"
        },
        typography: {
          heading: "1.1em",
          stats: "1em",
          statsSubtext: "0.9em"
        },
        grid: {
          boxSize: 28,
          gapSize: 3,
          cellFontSize: "0.7em",
          cellPadding: "1px",
          positionFontSize: "0.9em",
          eventFontSize: "0.65em",
          dateFontSize: "0.6em"
        },
        button: {
          padding: "6px 12px",
          fontSize: "0.9em",
          marginTop: "10px"
        }
      };
      const desktopConfig = {
        isMobile: false,
        container: {
          padding: "20px",
          marginTop: "20px"
        },
        typography: {
          heading: "1.3em",
          stats: "1.2em",
          statsSubtext: "1em"
        },
        grid: {
          boxSize: 100,
          gapSize: 5,
          cellFontSize: "0.9em",
          cellPadding: "2px",
          positionFontSize: "1.2em",
          eventFontSize: "0.8em",
          dateFontSize: "0.7em"
        },
        button: {
          padding: "8px 15px",
          fontSize: "1em",
          marginTop: "15px"
        }
      };
      const isMobile = window.innerWidth < 768;
      return isMobile ? mobileConfig : desktopConfig;
    }
    function findResultsTable() {
      const tables = document.querySelectorAll("#results");
      return tables[tables.length - 1];
    }
    function extractPositionBingoData(table) {
      const completedPositions = {};
      const rows = Array.from(table.querySelectorAll("tr")).reverse();
      let totalEvents = 0;
      for (const row of rows) {
        const cells = row.querySelectorAll("td");
        if (cells.length < 5) continue;
        const position = cells[3].textContent.trim();
        const lastTwoDigits = parseInt(position.slice(-2), 10);
        const eventName = cells[0].textContent.trim();
        const date = cells[1].textContent.trim();
        if (!isNaN(lastTwoDigits) && lastTwoDigits >= 0 && lastTwoDigits < GRID_SIZE) {
          if (!completedPositions[lastTwoDigits]) {
            completedPositions[lastTwoDigits] = [];
          }
          completedPositions[lastTwoDigits].push({ eventName, date, position });
          if (Object.keys(completedPositions).length === GRID_SIZE) {
            break;
          }
        }
        totalEvents++;
      }
      return {
        completedPositions,
        remainingPositions: Array.from({ length: GRID_SIZE }, (_, i) => i).filter(
          (pos) => !completedPositions[pos]
        ),
        completedCount: Object.keys(completedPositions).length,
        totalEvents
      };
    }
    function createPositionBingoContainer(data) {
      const responsive = getResponsiveConfig();
      const container = document.createElement("div");
      container.id = "positionBingoContainer";
      container.className = "parkrun-position-bingo-container";
      container.style.width = "100%";
      container.style.maxWidth = "1200px";
      container.style.margin = `${responsive.container.marginTop} auto`;
      container.style.padding = responsive.container.padding;
      container.style.backgroundColor = "#2b223d";
      container.style.borderRadius = "8px";
      container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
      container.style.color = "#e0e0e0";
      container.style.textAlign = "center";
      const heading = document.createElement("h3");
      heading.textContent = "Position Bingo Challenge";
      heading.style.marginBottom = responsive.isMobile ? "8px" : "10px";
      heading.style.color = "#FFA300";
      heading.style.fontSize = responsive.typography.heading;
      container.appendChild(heading);
      const stats = document.createElement("div");
      stats.innerHTML = `<div style="font-size: ${responsive.typography.stats}; margin-bottom: ${responsive.isMobile ? "8px" : "10px"};"><strong>` + data.completedCount + " of " + GRID_SIZE + `</strong> positions completed</div><div style="font-size: ${responsive.typography.statsSubtext};">After ` + data.totalEvents + " parkruns</div>";
      container.appendChild(stats);
      const COLUMNS = 10;
      const ROWS = Math.ceil(GRID_SIZE / COLUMNS);
      const BOX_SIZE = responsive.grid.boxSize;
      const GAP_SIZE = responsive.grid.gapSize;
      const grid = document.createElement("div");
      grid.style.display = "grid";
      grid.style.gridTemplateColumns = `repeat(${COLUMNS}, ${BOX_SIZE}px)`;
      grid.style.gridTemplateRows = `repeat(${ROWS}, ${BOX_SIZE}px)`;
      grid.style.gap = `${GAP_SIZE}px`;
      grid.style.margin = "0 auto";
      grid.style.justifyContent = "center";
      for (let i = 0; i < GRID_SIZE; i++) {
        const cell = document.createElement("div");
        cell.style.boxSizing = "border-box";
        cell.style.border = "1px solid #666";
        cell.style.borderRadius = "4px";
        cell.style.backgroundColor = data.completedPositions[i] ? "#FFA300" : "#008080";
        cell.style.color = "#fff";
        cell.style.textAlign = "left";
        cell.style.padding = responsive.grid.cellPadding;
        cell.style.fontWeight = "bold";
        cell.style.fontSize = responsive.grid.cellFontSize;
        cell.style.cursor = data.completedPositions[i] ? "pointer" : "default";
        cell.style.aspectRatio = "1";
        const positionText = document.createElement("div");
        positionText.textContent = i.toString().padStart(2, "0");
        positionText.style.fontSize = responsive.grid.positionFontSize;
        positionText.style.marginBottom = responsive.isMobile ? "2px" : "5px";
        cell.appendChild(positionText);
        if (data.completedPositions[i]) {
          const eventDetails = document.createElement("div");
          eventDetails.innerHTML = `<div style="font-size: ${responsive.grid.eventFontSize}; text-align: center;">` + data.completedPositions[i][0].eventName + `<br><span style="font-size: ${responsive.grid.dateFontSize};">` + data.completedPositions[i][0].date + " (" + data.completedPositions[i][0].position + ")</span></div>";
          if (responsive.isMobile) {
            eventDetails.style.display = "none";
          }
          cell.appendChild(eventDetails);
          cell.addEventListener("click", () => {
            const popupResponsive = getResponsiveConfig();
            const overlay = document.createElement("div");
            overlay.style.position = "fixed";
            overlay.style.top = "0";
            overlay.style.left = "0";
            overlay.style.width = "100%";
            overlay.style.height = "100%";
            overlay.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
            overlay.style.zIndex = "999";
            overlay.addEventListener("click", () => {
              document.body.removeChild(overlay);
            });
            const popup = document.createElement("div");
            popup.style.position = "fixed";
            popup.style.top = "50%";
            popup.style.left = "50%";
            popup.style.transform = "translate(-50%, -50%)";
            popup.style.backgroundColor = "#2b223d";
            popup.style.color = "#fff";
            const popupPadding = popupResponsive.isMobile ? "15px" : "20px";
            popup.style.padding = popupPadding;
            popup.style.borderRadius = "8px";
            popup.style.boxShadow = "0 2px 4px rgba(0,0,0,0.5)";
            popup.style.zIndex = "1000";
            popup.style.maxWidth = popupResponsive.isMobile ? "95%" : "90%";
            popup.style.maxHeight = popupResponsive.isMobile ? "85%" : "80%";
            popup.style.overflowY = "auto";
            popup.style.fontSize = popupResponsive.isMobile ? "0.9em" : "1em";
            const popupHeading = document.createElement("h4");
            popupHeading.textContent = `Position ${i.toString().padStart(2, "0")}`;
            popupHeading.style.marginBottom = "10px";
            popupHeading.style.color = "#FFA300";
            popup.appendChild(popupHeading);
            data.completedPositions[i].forEach(({ eventName, date, position }) => {
              const entry = document.createElement("div");
              entry.style.marginBottom = "10px";
              entry.innerHTML = "<strong>" + eventName + '</strong><br><span style="font-size: 0.9em;">' + date + " (" + position + ")</span>";
              popup.appendChild(entry);
            });
            overlay.appendChild(popup);
            document.body.appendChild(overlay);
          });
        }
        grid.appendChild(cell);
      }
      container.appendChild(grid);
      addDownloadButton(container);
      return container;
    }
    function addDownloadButton(container) {
      const responsive = getResponsiveConfig();
      const btnContainer = document.createElement("div");
      btnContainer.style.marginTop = responsive.button.marginTop;
      btnContainer.id = "position-bingo-download-btn-container";
      const downloadBtn = document.createElement("button");
      downloadBtn.textContent = "💾 Save as Image";
      downloadBtn.style.padding = responsive.button.padding;
      downloadBtn.style.backgroundColor = "#FFA300";
      downloadBtn.style.color = "#2b223d";
      downloadBtn.style.border = "none";
      downloadBtn.style.borderRadius = "4px";
      downloadBtn.style.cursor = "pointer";
      downloadBtn.style.fontWeight = "bold";
      downloadBtn.style.fontSize = responsive.button.fontSize;
      downloadBtn.addEventListener("mouseover", function() {
        this.style.backgroundColor = "#e59200";
      });
      downloadBtn.addEventListener("mouseout", function() {
        this.style.backgroundColor = "#FFA300";
      });
      markSaveChartControls(btnContainer);
      downloadBtn.addEventListener("click", function() {
        const timestamp = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
        const parkrunnerId = window.location.pathname.split("/")[2] || "parkrunner";
        saveChartImage({
          container,
          button: downloadBtn,
          filename: `position-bingo-${parkrunnerId}-${timestamp}.png`,
          backgroundColor: "#2b223d"
        });
      });
      btnContainer.appendChild(downloadBtn);
      container.appendChild(btnContainer);
    }
    function initPositionBingoChallenge() {
      const resultsTable = findResultsTable();
      if (!resultsTable) {
        console.log("Results table not found");
        return;
      }
      const data = extractPositionBingoData(resultsTable);
      const positionBingoContainer = createPositionBingoContainer(data);
      attachPanel(positionBingoContainer, {
        id: "positionBingoContainer",
        label: "Position",
        insertionPoint: findInsertionPoint(),
        storageKey: "parkrun-all-results-selected-panel"
      });
    }
    initPositionBingoChallenge();
  })();
})();
