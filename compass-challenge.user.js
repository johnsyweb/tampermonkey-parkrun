// ==UserScript==
// @name         parkrun Compass Challenge
// @description  Visualises a parkrunner's progress on the compass challenge: finish at events with North, South, East and West in their names. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/compass-challenge.user.js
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
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/compass-challenge.user.js
// @version      1.3.1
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

  // src/compass-challenge.user.js
  (function() {
    "use strict";
    const { attachPanel, findInsertionPoint } = require_panel_host();
    const { markSaveChartControls, saveChartImage } = require_save_chart_image();
    const STYLES = {
      backgroundColor: "#2b223d",
      accentColor: "#FFA300",
      completedColor: "#53BA9D",
      pendingColor: "#666",
      textColor: "#e0e0e0",
      subtleTextColor: "#cccccc"
    };
    const DIRECTION_PATTERNS = {
      north: /north/i,
      south: /south/i,
      east: /east/i,
      west: /west/i
    };
    function getResponsiveConfig() {
      const mobileConfig = {
        isMobile: true,
        spacing: {
          small: "10px",
          medium: "15px",
          statsMarginBottom: "8px",
          completionMarginTop: "8px"
        },
        container: {
          padding: "10px",
          marginTop: "10px"
        },
        typography: {
          heading: "1.1em",
          stats: "1em",
          statsSubtext: "0.9em",
          completion: "0.95em"
        },
        compass: {
          baseSize: 320
        },
        button: {
          padding: "6px 12px",
          fontSize: "0.9em",
          marginTop: "10px"
        }
      };
      const desktopConfig = {
        isMobile: false,
        spacing: {
          small: "20px",
          medium: "20px",
          statsMarginBottom: "10px",
          completionMarginTop: "10px"
        },
        container: {
          padding: "20px",
          marginTop: "20px"
        },
        typography: {
          heading: "1.3em",
          stats: "1.2em",
          statsSubtext: "1em",
          completion: "1.1em"
        },
        compass: {
          baseSize: 700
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
    function extractCompassData(table) {
      const directions = {
        north: null,
        south: null,
        east: null,
        west: null
      };
      let completedCount = 0;
      let dateOfCompletion = null;
      let totalEvents = 0;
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
        allResults.push({
          eventName,
          date,
          eventNumber,
          time
        });
      });
      const reversedResults = allResults.reverse();
      for (let i = 0; !dateOfCompletion && i < reversedResults.length; i++) {
        const result = reversedResults[i];
        const { eventName, date, eventNumber, time } = result;
        totalEvents++;
        for (const [direction, pattern] of Object.entries(DIRECTION_PATTERNS)) {
          if (pattern.test(eventName) && !directions[direction]) {
            directions[direction] = {
              eventName,
              date,
              eventNumber,
              time
            };
            completedCount++;
            if (completedCount === 4 && !dateOfCompletion) {
              dateOfCompletion = date;
            }
          }
        }
      }
      return {
        directions,
        completedCount,
        dateOfCompletion,
        totalEvents
      };
    }
    function createCompassContainer(title) {
      const responsive = getResponsiveConfig();
      const container = document.createElement("div");
      container.className = "parkrun-compass-container";
      container.style.width = "100%";
      container.style.maxWidth = "800px";
      container.style.margin = `${responsive.container.marginTop} auto`;
      container.style.padding = responsive.container.padding;
      container.style.backgroundColor = STYLES.backgroundColor;
      container.style.borderRadius = "8px";
      container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
      container.style.textAlign = "center";
      const heading = document.createElement("h3");
      heading.textContent = title;
      heading.style.marginBottom = responsive.spacing.small;
      heading.style.color = STYLES.accentColor;
      heading.style.fontSize = responsive.typography.heading;
      container.appendChild(heading);
      return container;
    }
    function createCompass(data) {
      const responsive = getResponsiveConfig();
      const container = createCompassContainer("Compass Challenge");
      const statsContainer = document.createElement("div");
      statsContainer.style.marginBottom = responsive.spacing.small;
      statsContainer.style.color = STYLES.textColor;
      let statsText = `<div style="font-size: ${responsive.typography.stats}; margin-bottom: ${responsive.spacing.statsMarginBottom};"><strong>${data.completedCount} of 4</strong> compass directions completed</div>`;
      statsText += `<div style="font-size: ${responsive.typography.statsSubtext};">After ${data.totalEvents} parkruns</div>`;
      if (data.dateOfCompletion) {
        statsText += `<div style="margin-top: ${responsive.spacing.completionMarginTop}; font-size: ${responsive.typography.completion};">🧭 Challenge completed on ${data.dateOfCompletion}</div>`;
      }
      statsContainer.innerHTML = statsText;
      container.appendChild(statsContainer);
      const desktopBaseSize = 700;
      const baseSize = responsive.isMobile ? Math.min(responsive.compass.baseSize, window.innerWidth - 40) : responsive.compass.baseSize;
      const compassContainer = document.createElement("div");
      compassContainer.style.position = "relative";
      compassContainer.style.width = `${baseSize}px`;
      compassContainer.style.height = `${baseSize}px`;
      compassContainer.style.margin = "0 auto";
      compassContainer.style.boxSizing = "content-box";
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");
      svg.setAttribute("viewBox", `0 0 ${desktopBaseSize} ${desktopBaseSize}`);
      svg.style.position = "absolute";
      svg.style.top = "0";
      svg.style.left = "0";
      const centerX = 350;
      const centerY = 350;
      const innerRadius = 30;
      const outerRadius = 230;
      const compassCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      compassCircle.setAttribute("cx", centerX);
      compassCircle.setAttribute("cy", centerY);
      compassCircle.setAttribute("r", outerRadius);
      compassCircle.setAttribute("fill", "#334");
      compassCircle.setAttribute("stroke", STYLES.accentColor);
      compassCircle.setAttribute("stroke-width", "5");
      svg.appendChild(compassCircle);
      const directions = [
        { name: "north", angle: 270, label: "N", data: data.directions.north },
        { name: "east", angle: 0, label: "E", data: data.directions.east },
        { name: "south", angle: 90, label: "S", data: data.directions.south },
        { name: "west", angle: 180, label: "W", data: data.directions.west }
      ];
      directions.forEach((dir) => {
        const angle = dir.angle * (Math.PI / 180);
        const tipX = centerX + outerRadius * Math.cos(angle);
        const tipY = centerY + outerRadius * Math.sin(angle);
        const midDistance = outerRadius * 0.5;
        const needleWidth = outerRadius * 0.12;
        const midPointX = centerX + midDistance * Math.cos(angle);
        const midPointY = centerY + midDistance * Math.sin(angle);
        const perpAngle = angle + Math.PI / 2;
        const widthX1 = midPointX + needleWidth * Math.cos(perpAngle);
        const widthY1 = midPointY + needleWidth * Math.sin(perpAngle);
        const widthX2 = midPointX - needleWidth * Math.cos(perpAngle);
        const widthY2 = midPointY - needleWidth * Math.sin(perpAngle);
        const needlePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const pathData = `M ${centerX} ${centerY} L ${widthX1} ${widthY1} L ${tipX} ${tipY} L ${widthX2} ${widthY2} Z`;
        needlePath.setAttribute("d", pathData);
        needlePath.setAttribute("fill", dir.data ? STYLES.completedColor : STYLES.pendingColor);
        needlePath.setAttribute("stroke", "#000");
        needlePath.setAttribute("stroke-width", "1");
        needlePath.setAttribute("stroke-opacity", "0.3");
        svg.appendChild(needlePath);
        const labelDistance = outerRadius * 0.5;
        const labelX = centerX + labelDistance * Math.cos(angle);
        const labelY = centerY + labelDistance * Math.sin(angle);
        const dirLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        dirLabel.setAttribute("x", labelX);
        dirLabel.setAttribute("y", labelY);
        dirLabel.setAttribute("text-anchor", "middle");
        dirLabel.setAttribute("dominant-baseline", "middle");
        dirLabel.setAttribute("fill", "#fff");
        dirLabel.setAttribute("font-size", "28px");
        dirLabel.setAttribute("font-weight", "bold");
        dirLabel.setAttribute("stroke", "#000");
        dirLabel.setAttribute("stroke-width", "1");
        dirLabel.setAttribute("paint-order", "stroke");
        dirLabel.textContent = dir.label;
        svg.appendChild(dirLabel);
        if (dir.data) {
          const nameMatch = dir.data.eventName.match(/(.+?)(?:\s+parkrun)?$/i);
          const displayName = nameMatch ? nameMatch[1] : dir.data.eventName;
          const combinedText = `${displayName} - ${dir.data.date}`;
          const pathId = `text-path-${dir.name}`;
          const textPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
          let pathD = "";
          const adjustedOffset = outerRadius + 15;
          const pathWidth = 170;
          switch (dir.name) {
            case "north":
              pathD = `M ${centerX - pathWidth} ${centerY - adjustedOffset} A ${adjustedOffset} ${adjustedOffset} 0 0 1 ${centerX + pathWidth} ${centerY - adjustedOffset}`;
              break;
            case "east":
              pathD = `M ${centerX + adjustedOffset} ${centerY - pathWidth} A ${adjustedOffset} ${adjustedOffset} 0 0 1 ${centerX + adjustedOffset} ${centerY + pathWidth}`;
              break;
            case "south":
              pathD = `M ${centerX - pathWidth} ${centerY + adjustedOffset} A ${adjustedOffset} ${adjustedOffset} 0 0 0 ${centerX + pathWidth} ${centerY + adjustedOffset}`;
              break;
            case "west":
              pathD = `M ${centerX - adjustedOffset} ${centerY + pathWidth} A ${adjustedOffset} ${adjustedOffset} 0 0 1 ${centerX - adjustedOffset} ${centerY - pathWidth}`;
              break;
            default:
              console.warn(`Unknown direction: ${dir.name}`);
              break;
          }
          textPath.setAttribute("id", pathId);
          textPath.setAttribute("d", pathD);
          textPath.setAttribute("fill", "none");
          svg.appendChild(textPath);
          const eventText = document.createElementNS("http://www.w3.org/2000/svg", "text");
          eventText.setAttribute("fill", "#FFFFFF");
          eventText.setAttribute("font-size", "14px");
          eventText.setAttribute("font-weight", "bold");
          const textPathElement = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
          textPathElement.setAttribute("href", `#${pathId}`);
          textPathElement.setAttribute("startOffset", "50%");
          textPathElement.setAttribute("text-anchor", "middle");
          if (dir.name === "south") {
            textPathElement.setAttribute("side", "left");
          }
          textPathElement.textContent = combinedText;
          eventText.appendChild(textPathElement);
          svg.appendChild(eventText);
        }
      });
      const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
      filter.setAttribute("id", "text-shadow");
      filter.setAttribute("x", "-20%");
      filter.setAttribute("y", "-20%");
      filter.setAttribute("width", "140%");
      filter.setAttribute("height", "140%");
      const feDropShadow = document.createElementNS("http://www.w3.org/2000/svg", "feDropShadow");
      feDropShadow.setAttribute("dx", "0");
      feDropShadow.setAttribute("dy", "0");
      feDropShadow.setAttribute("stdDeviation", "2");
      feDropShadow.setAttribute("flood-color", "#000000");
      feDropShadow.setAttribute("flood-opacity", "0.7");
      filter.appendChild(feDropShadow);
      defs.appendChild(filter);
      svg.appendChild(defs);
      const centerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      centerCircle.setAttribute("cx", centerX);
      centerCircle.setAttribute("cy", centerY);
      centerCircle.setAttribute("r", innerRadius);
      centerCircle.setAttribute("fill", STYLES.accentColor);
      svg.appendChild(centerCircle);
      const percentageText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      percentageText.setAttribute("x", centerX);
      percentageText.setAttribute("y", centerY);
      percentageText.setAttribute("text-anchor", "middle");
      percentageText.setAttribute("dominant-baseline", "middle");
      percentageText.setAttribute("fill", STYLES.backgroundColor);
      percentageText.setAttribute("font-size", "24px");
      percentageText.setAttribute("font-weight", "bold");
      percentageText.textContent = `${Math.round(data.completedCount / 4 * 100)}%`;
      svg.appendChild(percentageText);
      compassContainer.appendChild(svg);
      container.appendChild(compassContainer);
      addDownloadButton(container);
      return container;
    }
    function addDownloadButton(container) {
      const responsive = getResponsiveConfig();
      const btnContainer = document.createElement("div");
      btnContainer.style.marginTop = responsive.button.marginTop;
      btnContainer.id = "compass-download-btn-container";
      const downloadBtn = document.createElement("button");
      downloadBtn.textContent = "💾 Save as Image";
      downloadBtn.style.padding = responsive.button.padding;
      downloadBtn.style.backgroundColor = STYLES.accentColor;
      downloadBtn.style.color = STYLES.backgroundColor;
      downloadBtn.style.border = "none";
      downloadBtn.style.borderRadius = "4px";
      downloadBtn.style.cursor = "pointer";
      downloadBtn.style.fontWeight = "bold";
      downloadBtn.style.fontSize = responsive.button.fontSize;
      downloadBtn.addEventListener("mouseover", function() {
        this.style.backgroundColor = "#e59200";
      });
      downloadBtn.addEventListener("mouseout", function() {
        this.style.backgroundColor = STYLES.accentColor;
      });
      markSaveChartControls(btnContainer);
      downloadBtn.addEventListener("click", function() {
        const timestamp = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
        const parkrunnerId = window.location.pathname.split("/")[2] || "parkrunner";
        saveChartImage({
          container,
          button: downloadBtn,
          filename: `compass-challenge-${parkrunnerId}-${timestamp}.png`,
          backgroundColor: STYLES.backgroundColor
        });
      });
      btnContainer.appendChild(downloadBtn);
      container.appendChild(btnContainer);
    }
    function initCompassChallenge() {
      const resultsTable = document.querySelector("#results");
      if (!resultsTable) {
        console.log("Results table not found");
        return;
      }
      const table = findResultsTable();
      const data = extractCompassData(table);
      const compassContainer = createCompass(data);
      attachPanel(compassContainer, {
        id: "compass-challenge",
        label: "Compass",
        insertionPoint: findInsertionPoint(),
        storageKey: "parkrun-all-results-selected-panel"
      });
    }
    initCompassChallenge();
  })();
})();
