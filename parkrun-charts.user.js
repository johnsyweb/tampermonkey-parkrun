// ==UserScript==
// @name         parkrun Charts
// @description  Adds a finishers-per-minute chart to parkrun results pages and a finishers and volunteers chart to event history pages. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-charts.user.js
// @grant        none
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/*/results/*
// @match        *://www.parkrun.co.at/*/results/*
// @match        *://www.parkrun.co.nl/*/results/*
// @match        *://www.parkrun.co.nz/*/results/*
// @match        *://www.parkrun.co.za/*/results/*
// @match        *://www.parkrun.com.au/*/results/*
// @match        *://www.parkrun.com.de/*/results/*
// @match        *://www.parkrun.dk/*/results/*
// @match        *://www.parkrun.fi/*/results/*
// @match        *://www.parkrun.fr/*/results/*
// @match        *://www.parkrun.ie/*/results/*
// @match        *://www.parkrun.it/*/results/*
// @match        *://www.parkrun.jp/*/results/*
// @match        *://www.parkrun.lt/*/results/*
// @match        *://www.parkrun.my/*/results/*
// @match        *://www.parkrun.no/*/results/*
// @match        *://www.parkrun.org.uk/*/results/*
// @match        *://www.parkrun.pl/*/results/*
// @match        *://www.parkrun.se/*/results/*
// @match        *://www.parkrun.sg/*/results/*
// @match        *://www.parkrun.us/*/results/*
// @namespace    http://tampermonkey.net/
// @require      https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js
// @require      https://html2canvas.hertzen.com/dist/html2canvas.min.js
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-charts.user.js
// @version      1.3.0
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

  // src/parkrun-charts.user.js
  var require_parkrun_charts_user = __commonJS({
    "src/parkrun-charts.user.js"(exports, module) {
      (function() {
        "use strict";
        const {
          attachPanel,
          findEventHistoryInsertionPoint,
          findResultsInsertionPoint,
          isEventHistoryPath,
          isSingleEventResultsPath
        } = require_panel_host();
        const { markSaveChartControls, saveChartImage } = require_save_chart_image();
        const STYLES = {
          backgroundColor: "#2b223d",
          barColor: "#FFA300",
          lineColor: "#53BA9D",
          textColor: "#e0e0e0",
          subtleTextColor: "#cccccc",
          gridColor: "rgba(200, 200, 200, 0.2)"
        };
        const DEBUG_WATERMARK = false;
        function createChartContainer(title, id, width = 800) {
          const container = document.createElement("div");
          container.className = "parkrun-chart-container " + id + "-container";
          container.style.width = "100%";
          container.style.maxWidth = width + "px";
          container.style.margin = "20px auto";
          container.style.padding = "15px";
          container.style.backgroundColor = STYLES.backgroundColor;
          container.style.borderRadius = "8px";
          container.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
          const heading = document.createElement("h3");
          heading.textContent = title;
          heading.style.textAlign = "center";
          heading.style.marginBottom = "15px";
          heading.style.color = STYLES.barColor;
          container.appendChild(heading);
          const canvas = document.createElement("canvas");
          canvas.id = id;
          container.appendChild(canvas);
          return { container, canvas };
        }
        function insertAfterFirst(selector, element) {
          const pageTitle = document.querySelector(selector);
          if (pageTitle && pageTitle.parentNode) {
            if (pageTitle.nextSibling) {
              pageTitle.parentNode.insertBefore(element, pageTitle.nextSibling);
            } else {
              pageTitle.parentNode.appendChild(element);
            }
          }
        }
        function placeChart(container) {
          const pathname = window.location.pathname;
          if (isEventHistoryPath(pathname)) {
            attachPanel(container, {
              id: "parkrun-charts",
              label: "Charts",
              insertionPoint: findEventHistoryInsertionPoint(),
              storageKey: "parkrun-event-history-selected-panel"
            });
            return;
          }
          if (isSingleEventResultsPath(pathname)) {
            attachPanel(container, {
              id: "parkrun-charts",
              label: "Charts",
              insertionPoint: findResultsInsertionPoint(),
              storageKey: "parkrun-results-selected-panel"
            });
            return;
          }
          insertAfterFirst(pathname.includes("/eventhistory/") ? "h1" : "h3", container);
        }
        function addChartDownloadButton(container) {
          const controlsContainer = document.createElement("div");
          controlsContainer.style.display = "flex";
          controlsContainer.style.justifyContent = "center";
          controlsContainer.style.marginTop = "10px";
          controlsContainer.style.marginBottom = "10px";
          const downloadBtn = document.createElement("button");
          downloadBtn.textContent = "💾 Save as Image";
          downloadBtn.style.padding = "6px 12px";
          downloadBtn.style.backgroundColor = STYLES.barColor;
          downloadBtn.style.color = "#2b223d";
          downloadBtn.style.border = "none";
          downloadBtn.style.borderRadius = "4px";
          downloadBtn.style.cursor = "pointer";
          downloadBtn.style.fontWeight = "bold";
          downloadBtn.style.display = "inline-block";
          downloadBtn.style.margin = "0 5px";
          downloadBtn.title = "Download chart as PNG image";
          downloadBtn.addEventListener("mouseover", function() {
            this.style.backgroundColor = "#e59200";
          });
          downloadBtn.addEventListener("mouseout", function() {
            this.style.backgroundColor = STYLES.barColor;
          });
          markSaveChartControls(controlsContainer);
          downloadBtn.addEventListener("click", function() {
            const timestamp = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
            const eventName = window.location.pathname.split("/")[1];
            const chartType = container.classList.contains("eventHistoryChart-container") ? "event-history" : "finishers";
            saveChartImage({
              container,
              button: downloadBtn,
              filename: `${eventName}-${chartType}-${timestamp}.png`,
              backgroundColor: STYLES.backgroundColor
            });
          });
          controlsContainer.appendChild(downloadBtn);
          container.appendChild(controlsContainer);
          return controlsContainer;
        }
        function extractFinishTimeData() {
          const timeData = {};
          const rows = document.querySelectorAll("tr.Results-table-row");
          let minMinute = Infinity;
          let maxMinute = 0;
          rows.forEach((row) => {
            const timeCell = row.querySelector("td.Results-table-td--time");
            if (!timeCell) return;
            const timeText = timeCell.textContent.trim();
            let totalMinutes;
            const hourMatch = timeText.match(/(\d+):(\d+):(\d+)/);
            if (hourMatch) {
              const hours = parseInt(hourMatch[1]);
              const minutes = parseInt(hourMatch[2]);
              totalMinutes = hours * 60 + minutes;
            } else {
              const minuteMatch = timeText.match(/(\d+):(\d+)/);
              if (!minuteMatch) return;
              totalMinutes = parseInt(minuteMatch[1]);
            }
            minMinute = Math.min(minMinute, totalMinutes);
            maxMinute = Math.max(maxMinute, totalMinutes);
            if (!timeData[totalMinutes]) {
              timeData[totalMinutes] = 1;
            } else {
              timeData[totalMinutes]++;
            }
          });
          for (let min = minMinute; min <= maxMinute; min++) {
            if (!timeData[min]) {
              timeData[min] = 0;
            }
          }
          return {
            timeData,
            minMinute,
            maxMinute
          };
        }
        function prepareFinisherChartData({ timeData, minMinute, maxMinute }) {
          const minutes = [];
          const counts = [];
          for (let min = minMinute; min <= maxMinute; min++) {
            minutes.push(min);
            counts.push(timeData[min] || 0);
          }
          const labels = minutes.map((min) => {
            const hours = Math.floor(min / 60);
            const remainingMins = min % 60;
            return `${hours}:${remainingMins.toString().padStart(2, "0")}`;
          });
          return {
            labels,
            data: counts
          };
        }
        function addWatermark(canvas) {
          const ctx = canvas.getContext("2d");
          let scriptName = "parkrun-charts";
          let scriptVersion = "unknown";
          let scriptUrl = "";
          if (typeof GM_info !== "undefined" && GM_info && GM_info.script) {
            scriptName = GM_info.script.name || scriptName;
            scriptVersion = GM_info.script.version || scriptVersion;
            scriptUrl = GM_info.script.homepage || "";
          }
          const watermarkText = [`Generated by ${scriptName} v${scriptVersion}`, scriptUrl];
          ctx.save();
          ctx.font = DEBUG_WATERMARK ? "bold 16px Arial" : "10px Arial";
          ctx.fillStyle = DEBUG_WATERMARK ? "rgba(255, 0, 0, 0.5)" : "rgba(200, 200, 200, 0.1)";
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          const padding = 10;
          const lineHeight = DEBUG_WATERMARK ? 20 : 14;
          const x = canvas.width - padding;
          let y = canvas.height - padding;
          for (let i = watermarkText.length - 1; i >= 0; i--) {
            const text = watermarkText[i];
            if (text) {
              ctx.fillText(text, x, y);
              y -= lineHeight;
            }
          }
          ctx.restore();
        }
        function createFinishersChart() {
          var _a, _b, _c, _d;
          const eventName = (_b = (_a = document.querySelector("h1")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim();
          const eventDate = (_d = (_c = document.querySelector("h3")) == null ? void 0 : _c.textContent) == null ? void 0 : _d.trim();
          const titlePrefix = [eventName, eventDate].filter(Boolean).join(" | ");
          const title = [titlePrefix, "Finishers per Minute"].filter(Boolean).join(": ");
          const timeData = extractFinishTimeData();
          const chartData = prepareFinisherChartData(timeData);
          if (chartData.labels.length === 0) {
            console.log("No finish time data found");
            return;
          }
          if (document.getElementById("finishersChart")) {
            console.log("Finishers chart already exists, skipping render");
            return;
          }
          const { container, canvas } = createChartContainer(title, "finishersChart");
          placeChart(container);
          addChartDownloadButton(container);
          const ctx = canvas.getContext("2d");
          new Chart(ctx, {
            type: "bar",
            data: {
              labels: chartData.labels,
              datasets: [
                {
                  label: "Number of Finishers",
                  data: chartData.data,
                  backgroundColor: STYLES.barColor,
                  borderColor: STYLES.barColor,
                  borderWidth: 1
                }
              ]
            },
            options: {
              animation: false,
              responsive: true,
              plugins: {
                legend: {
                  labels: {
                    color: STYLES.textColor
                  }
                },
                title: {
                  display: false,
                  color: STYLES.textColor
                },
                tooltip: {
                  callbacks: {
                    title: (tooltipItems) => {
                      const item = tooltipItems[0];
                      const label = item.label;
                      if (label.includes(":")) {
                        const [hours, mins] = label.split(":");
                        return `${hours} hour${hours === "1" ? "" : "s"} ${mins} minute${mins === "01" ? "" : "s"}`;
                      } else {
                        const minute = label.replace("'", "");
                        return `${minute} minute${minute === "1" ? "" : "s"}`;
                      }
                    },
                    label: (context) => {
                      return `${context.raw} finisher${context.raw === 1 ? "" : "s"}`;
                    }
                  }
                }
              },
              scales: {
                x: {
                  title: {
                    display: true,
                    text: "Finish Time",
                    color: STYLES.textColor
                  },
                  ticks: {
                    color: STYLES.subtleTextColor
                  },
                  grid: {
                    color: STYLES.gridColor
                  }
                },
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: "Number of Finishers",
                    color: STYLES.textColor
                  },
                  ticks: {
                    precision: 0,
                    color: STYLES.subtleTextColor
                  },
                  grid: {
                    color: STYLES.gridColor
                  }
                }
              },
              onHover: () => {
                setTimeout(() => addWatermark(canvas), 0);
              },
              onResize: () => {
                setTimeout(() => addWatermark(canvas), 0);
              },
              customPlugin: {
                id: "watermarkPlugin",
                afterDraw: () => {
                  setTimeout(() => addWatermark(canvas), 0);
                }
              }
            }
          });
          setTimeout(() => addWatermark(canvas), 0);
        }
        function extractEventHistoryData() {
          var _a, _b;
          const title = (_b = (_a = document.querySelector("h1")) == null ? void 0 : _a.textContent.trim()) != null ? _b : "Event History";
          const eventNumbers = [];
          const dates = [];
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
            finishers,
            volunteers
          };
        }
        function eventHistoryHasEnoughEventsForRollingAverage(eventCount, windowSize) {
          return eventCount >= windowSize;
        }
        function isRecordFinisherOrVolunteerCount(count, minMax) {
          return count === minMax.min.value || count === minMax.max.value;
        }
        function calculateRollingAverage(data, windowSize) {
          const result = [];
          for (let i = 0; i < data.length; i++) {
            if (i < windowSize - 1) {
              result.push(null);
            } else {
              let sum = 0;
              for (let j = 0; j < windowSize; j++) {
                sum += data[i - j];
              }
              result.push(parseFloat((sum / windowSize).toFixed(1)));
            }
          }
          return result;
        }
        function findMinMaxPoints(data, eventNumbers, dates) {
          let minValue = Infinity;
          let maxValue = -Infinity;
          let minIndex = -1;
          let maxIndex = -1;
          for (let i = 0; i < data.length; i++) {
            if (data[i] < minValue) {
              minValue = data[i];
              minIndex = i;
            }
            if (data[i] === minValue) {
              minIndex = i;
            }
            if (data[i] > maxValue) {
              maxValue = data[i];
              maxIndex = i;
            }
            if (data[i] === maxValue) {
              maxIndex = i;
            }
          }
          return {
            min: {
              value: minValue,
              eventNumber: eventNumbers[minIndex],
              date: dates[minIndex],
              index: minIndex
            },
            max: {
              value: maxValue,
              eventNumber: eventNumbers[maxIndex],
              date: dates[maxIndex],
              index: maxIndex
            }
          };
        }
        function sameOrderOfMagnitude(a, b) {
          if (a === 0 || b === 0) return false;
          return Math.floor(Math.log10(a)) === Math.floor(Math.log10(b));
        }
        function buildEventHistoryDatasets({
          historyData,
          finishersAxisId,
          volunteersAxisId,
          finishersRollingAvg,
          volunteersRollingAvg,
          rollingAvgWindowSize
        }) {
          const datasets = [
            {
              label: "Finishers",
              data: historyData.finishers,
              backgroundColor: STYLES.barColor,
              borderColor: STYLES.barColor,
              borderWidth: 1,
              yAxisID: finishersAxisId,
              order: 1
            },
            {
              label: "Volunteers",
              data: historyData.volunteers,
              type: "line",
              borderColor: STYLES.lineColor,
              backgroundColor: "rgba(83, 186, 157, 0.2)",
              borderWidth: 1,
              pointBackgroundColor: STYLES.lineColor,
              pointRadius: 2,
              fill: false,
              tension: 0.2,
              yAxisID: volunteersAxisId,
              order: 2
            }
          ];
          if (eventHistoryHasEnoughEventsForRollingAverage(
            historyData.eventNumbers.length,
            rollingAvgWindowSize
          )) {
            datasets.push(
              {
                label: `${rollingAvgWindowSize}-Event Avg (Finishers)`,
                data: finishersRollingAvg,
                type: "line",
                borderColor: STYLES.barColor,
                backgroundColor: "transparent",
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                fill: false,
                yAxisID: finishersAxisId,
                order: 0
              },
              {
                label: `${rollingAvgWindowSize}-Event Avg (Volunteers)`,
                data: volunteersRollingAvg,
                type: "line",
                borderColor: STYLES.lineColor,
                backgroundColor: "transparent",
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                fill: false,
                yAxisID: volunteersAxisId,
                order: 3
              }
            );
          }
          return datasets;
        }
        function formatLatestEventSummaryHtml({
          latestDate,
          latestEventNumber,
          latestFinishers,
          latestVolunteers,
          latestFinishersAvg,
          latestVolunteersAvg,
          rollingAvgWindowSize
        }) {
          const finishersAvgSuffix = latestFinishersAvg !== null && latestFinishersAvg !== void 0 ? ` (${rollingAvgWindowSize}-Event avg: ${latestFinishersAvg.toFixed(1)})` : "";
          const volunteersAvgSuffix = latestVolunteersAvg !== null && latestVolunteersAvg !== void 0 ? ` (${rollingAvgWindowSize}-Event avg: ${latestVolunteersAvg.toFixed(1)})` : "";
          return `
      <strong>Latest event:</strong> ${latestDate} (Event #${latestEventNumber}) |
      <span style="color: ${STYLES.barColor}">Finishers: ${latestFinishers}${finishersAvgSuffix}</span> |
      <span style="color: ${STYLES.lineColor}">Volunteers: ${latestVolunteers}${volunteersAvgSuffix}</span>
    `;
        }
        function createEventHistoryChart() {
          if (document.getElementById("eventHistoryChart")) {
            console.log("Event history chart already exists, skipping render");
            return;
          }
          const historyData = extractEventHistoryData();
          if (historyData.eventNumbers.length === 0) {
            console.log("No event history data found");
            return;
          }
          const rollingAvgWindowSize = 12;
          const finishersRollingAvg = calculateRollingAverage(
            historyData.finishers,
            rollingAvgWindowSize
          );
          const volunteersRollingAvg = calculateRollingAverage(
            historyData.volunteers,
            rollingAvgWindowSize
          );
          const finishersMinMax = findMinMaxPoints(
            historyData.finishers,
            historyData.eventNumbers,
            historyData.dates
          );
          const volunteersMinMax = findMinMaxPoints(
            historyData.volunteers,
            historyData.eventNumbers,
            historyData.dates
          );
          const axisDefs = {
            "y-parkrunners": {
              type: "linear",
              position: "left",
              beginAtZero: true,
              title: { display: true, text: "parkrunners", color: STYLES.textColor },
              ticks: { precision: 0, color: STYLES.subtleTextColor },
              grid: { color: STYLES.gridColor }
            },
            "y-finishers": {
              type: "linear",
              position: "left",
              beginAtZero: true,
              title: { display: true, text: "Number of Finishers", color: STYLES.barColor },
              ticks: { precision: 0, color: STYLES.barColor },
              grid: { color: STYLES.gridColor }
            },
            "y-volunteers": {
              type: "linear",
              position: "right",
              beginAtZero: true,
              title: { display: true, text: "Number of Volunteers", color: STYLES.lineColor },
              ticks: { precision: 0, color: STYLES.lineColor },
              grid: { display: false }
            }
          };
          const finishersMax = finishersMinMax.max.value;
          const volunteersMax = volunteersMinMax.max.value;
          const useSingleYAxis = sameOrderOfMagnitude(finishersMax, volunteersMax);
          const finishersAxisId = useSingleYAxis ? "y-parkrunners" : "y-finishers";
          const volunteersAxisId = useSingleYAxis ? "y-parkrunners" : "y-volunteers";
          const { container, canvas } = createChartContainer(
            `${historyData.title}: Finishers & Volunteers`,
            "eventHistoryChart",
            1e3
          );
          canvas.height = 400;
          canvas.style.height = "400px";
          canvas.style.maxHeight = "400px";
          placeChart(container);
          const ctx = canvas.getContext("2d");
          const latestIndex = historyData.dates.length - 1;
          const latestSummary = document.createElement("div");
          latestSummary.className = "chart-latest-summary";
          latestSummary.style.marginTop = "10px";
          latestSummary.style.color = STYLES.textColor;
          latestSummary.style.fontSize = "14px";
          latestSummary.style.textAlign = "center";
          latestSummary.style.wordBreak = "break-word";
          latestSummary.innerHTML = formatLatestEventSummaryHtml({
            latestDate: historyData.dates[latestIndex],
            latestEventNumber: historyData.eventNumbers[latestIndex],
            latestFinishers: historyData.finishers[latestIndex],
            latestVolunteers: historyData.volunteers[latestIndex],
            latestFinishersAvg: finishersRollingAvg[latestIndex],
            latestVolunteersAvg: volunteersRollingAvg[latestIndex],
            rollingAvgWindowSize
          });
          container.appendChild(latestSummary);
          const statsFooter = document.createElement("div");
          statsFooter.className = "chart-stats-footer";
          statsFooter.style.marginTop = "10px";
          statsFooter.style.padding = "10px";
          statsFooter.style.backgroundColor = STYLES.backgroundColor;
          statsFooter.style.color = STYLES.textColor;
          statsFooter.style.borderRadius = "4px";
          statsFooter.style.fontSize = "14px";
          statsFooter.style.textAlign = "center";
          statsFooter.innerHTML = `
      <span style="color: ${STYLES.barColor}">Finishers:</span> Min: ${finishersMinMax.min.value} (${finishersMinMax.min.date}, Event #${finishersMinMax.min.eventNumber}) |
      Max: ${finishersMinMax.max.value} (${finishersMinMax.max.date}, Event #${finishersMinMax.max.eventNumber})<br>
      <span style="color: ${STYLES.lineColor}">Volunteers:</span> Min: ${volunteersMinMax.min.value} (${volunteersMinMax.min.date}, Event #${volunteersMinMax.min.eventNumber}) |
      Max: ${volunteersMinMax.max.value} (${volunteersMinMax.max.date}, Event #${volunteersMinMax.max.eventNumber})
    `;
          container.appendChild(statsFooter);
          const xAxis = {
            title: {
              display: true,
              text: "Date",
              color: STYLES.textColor
            },
            ticks: {
              color: STYLES.subtleTextColor,
              maxRotation: 45,
              minRotation: 45,
              callback: function(value, index) {
                const totalEvents = historyData.dates.length;
                let showEvery = 1;
                if (totalEvents > 100) {
                  showEvery = 10;
                } else if (totalEvents > 50) {
                  showEvery = 5;
                } else if (totalEvents > 20) {
                  showEvery = 2;
                }
                if (index === 0 || index === historyData.dates.length - 1) {
                  return historyData.dates[index];
                }
                return index % showEvery === 0 ? historyData.dates[index] : "";
              }
            },
            grid: {
              color: STYLES.gridColor
            }
          };
          const datasets = buildEventHistoryDatasets({
            historyData,
            finishersAxisId,
            volunteersAxisId,
            finishersRollingAvg,
            volunteersRollingAvg,
            rollingAvgWindowSize
          });
          const scales = { x: xAxis };
          scales[finishersAxisId] = axisDefs[finishersAxisId];
          if (volunteersAxisId !== finishersAxisId) {
            scales[volunteersAxisId] = axisDefs[volunteersAxisId];
          }
          new Chart(ctx, {
            type: "bar",
            data: {
              labels: historyData.dates,
              datasets
            },
            options: {
              animation: false,
              responsive: true,
              maintainAspectRatio: true,
              aspectRatio: 2.5,
              plugins: {
                legend: {
                  labels: {
                    color: STYLES.textColor,
                    usePointStyle: true
                  }
                },
                tooltip: {
                  mode: "index",
                  callbacks: {
                    title: function(tooltipItems) {
                      const index = tooltipItems[0].dataIndex;
                      const eventNumber = historyData.eventNumbers[index];
                      const date = historyData.dates[index];
                      return `${date} (Event #${eventNumber})`;
                    },
                    label: function(tooltipItem) {
                      const datasetLabel = tooltipItem.dataset.label || "";
                      if (datasetLabel === "Finishers") {
                        return `Finishers: ${tooltipItem.raw}`;
                      } else if (datasetLabel === "Volunteers") {
                        return `Volunteers: ${tooltipItem.raw}`;
                      } else if (datasetLabel.includes("Avg")) {
                        return `${datasetLabel}: ${tooltipItem.raw}`;
                      }
                      return tooltipItem.formattedValue;
                    }
                  }
                }
              },
              scales,
              onHover: () => {
                setTimeout(() => addWatermark(canvas), 0);
              },
              onResize: () => {
                setTimeout(() => addWatermark(canvas), 0);
              },
              customPlugin: {
                id: "watermarkPlugin",
                afterDraw: () => {
                  setTimeout(() => addWatermark(canvas), 0);
                }
              }
            }
          });
          setTimeout(() => addWatermark(canvas), 0);
          addChartDownloadButton(container);
        }
        function initCharts() {
          if (typeof Chart === "undefined") {
            console.error("Chart.js not loaded");
            return;
          }
          const resultsTable = document.querySelector(".Results-table");
          if (!resultsTable) {
            console.log("Results table not found");
            return;
          }
          const pageUrl = window.location.href;
          const isEventHistoryPage = pageUrl.includes("/eventhistory/");
          if (isEventHistoryPage) {
            createEventHistoryChart();
          } else {
            createFinishersChart();
          }
        }
        if (typeof module !== "undefined" && typeof module.exports !== "undefined" && typeof globalThis !== "undefined" && globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
          module.exports.sameOrderOfMagnitude = sameOrderOfMagnitude;
          module.exports.eventHistoryHasEnoughEventsForRollingAverage = eventHistoryHasEnoughEventsForRollingAverage;
          module.exports.isRecordFinisherOrVolunteerCount = isRecordFinisherOrVolunteerCount;
          module.exports.buildEventHistoryDatasets = buildEventHistoryDatasets;
          module.exports.formatLatestEventSummaryHtml = formatLatestEventSummaryHtml;
        } else {
          initCharts();
        }
      })();
    }
  });
  require_parkrun_charts_user();
})();
