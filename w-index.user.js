// ==UserScript==
// @name         parkrun Wilson index display
// @description  Calculates a parkrunner's Wilson index: the highest consecutive parkrun event number completed, starting from event #1. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/w-index.user.js
// @grant        none
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/parkrunner/*/all/
// @match        *://www.parkrun.co.at/parkrunner/*/all/
// @match        *://www.parkrun.co.nl/parkrunner/*/all/
// @match        *://www.parkrun.co.nz/parkrunner/*/all/
// @match        *://www.parkrun.co.za/parkrunner/*/all/
// @match        *://www.parkrun.com.au/parkrunner/*/all/
// @match        *://www.parkrun.com.de/parkrunner/*/all/
// @match        *://www.parkrun.dk/parkrunner/*/all/
// @match        *://www.parkrun.fi/parkrunner/*/all/
// @match        *://www.parkrun.fr/parkrunner/*/all/
// @match        *://www.parkrun.ie/parkrunner/*/all/
// @match        *://www.parkrun.it/parkrunner/*/all/
// @match        *://www.parkrun.jp/parkrunner/*/all/
// @match        *://www.parkrun.lt/parkrunner/*/all/
// @match        *://www.parkrun.my/parkrunner/*/all/
// @match        *://www.parkrun.no/parkrunner/*/all/
// @match        *://www.parkrun.org.uk/parkrunner/*/all/
// @match        *://www.parkrun.pl/parkrunner/*/all/
// @match        *://www.parkrun.se/parkrunner/*/all/
// @match        *://www.parkrun.sg/parkrunner/*/all/
// @match        *://www.parkrun.us/parkrunner/*/all/
// @namespace    http://tampermonkey.net/
// @require      https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/w-index.user.js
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

  // src/w-index.user.js
  var require_w_index_user = __commonJS({
    "src/w-index.user.js"(exports, module) {
      (function() {
        "use strict";
        const { attachPanel, findInsertionPoint } = require_panel_host();
        function findResultsTable(document2, columnCount = 7) {
          const tables = document2.querySelectorAll('[id="results"]');
          let matchingTable = null;
          for (const table of tables) {
            const firstRow = table.querySelector("tr");
            if (firstRow) {
              const columns = firstRow.querySelectorAll("th, td").length;
              if (columns === columnCount) {
                matchingTable = table;
                break;
              }
            }
          }
          return matchingTable;
        }
        function extractEventDetails(table) {
          const rows = Array.from(table.querySelectorAll("tbody > tr"));
          return rows.reverse().map((row) => {
            const eventName = row.querySelector("td:nth-child(1)").textContent.trim();
            const eventDate = row.querySelector("td:nth-child(2)").textContent.trim();
            const eventNumber = row.querySelector("td:nth-child(3)").textContent.trim();
            return {
              eventName,
              eventDate,
              eventNumber: parseInt(eventNumber, 10)
            };
          });
        }
        function calculateWilsonIndex(events) {
          let wilsonIndex = 0;
          const eventNumbers = events.map((e) => e.eventNumber).sort((a, b) => a - b);
          for (const eventNumber of eventNumbers) {
            if (eventNumber >= wilsonIndex + 2) {
              break;
            } else if (eventNumber === wilsonIndex + 1) {
              wilsonIndex++;
            }
          }
          return wilsonIndex;
        }
        function calculateWilsonIndexOverTime(events) {
          const wilsonIndices = [];
          for (let i = 0; i < events.length; i++) {
            const subset = events.slice(0, i + 1);
            const parkruns = i + 1;
            const event = `${events[i].eventName} # ${events[i].eventNumber} on ${events[i].eventDate}`;
            const wilsonIndex = calculateWilsonIndex(subset);
            wilsonIndices.push({ parkruns, event, wilsonIndex });
          }
          return wilsonIndices;
        }
        function getResponsiveConfig() {
          const mobileConfig = {
            isMobile: true,
            spacing: {
              small: "10px",
              medium: "15px"
            },
            container: {
              padding: "10px",
              marginTop: "10px"
            },
            typography: {
              wilsonIndex: "1.2em",
              input: "16px",
              button: "16px"
            },
            chart: {
              height: "250px",
              fonts: {
                title: 14,
                axisTitle: 12,
                axisTicks: 10,
                legend: 11,
                tooltipTitle: 12,
                tooltipBody: 11
              }
            },
            form: {
              marginBottom: "10px",
              input: {
                width: "calc(100% - 20px)",
                maxWidth: "300px",
                padding: "8px",
                marginRight: "0"
              },
              button: {
                padding: "8px 15px",
                width: "calc(100% - 20px)",
                maxWidth: "300px"
              },
              layout: {
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                alignItems: "center"
              }
            }
          };
          const desktopConfig = {
            isMobile: false,
            spacing: {
              small: "20px",
              medium: "20px"
            },
            container: {
              padding: "20px",
              marginTop: "20px"
            },
            typography: {
              wilsonIndex: "1.5em",
              input: "inherit",
              button: "inherit"
            },
            chart: {
              height: "300px",
              fonts: {
                title: 16,
                axisTitle: 14,
                axisTicks: 12,
                legend: 12,
                tooltipTitle: 14,
                tooltipBody: 12
              }
            },
            form: {
              marginBottom: "20px",
              input: {
                width: "300px",
                maxWidth: "300px",
                padding: "5px",
                marginRight: "10px"
              },
              button: {
                padding: "5px 10px",
                width: "auto",
                maxWidth: "none"
              },
              layout: {
                display: "block",
                flexDirection: "row",
                gap: "0",
                alignItems: "flex-start"
              }
            }
          };
          const isMobile = window.innerWidth < 768;
          return isMobile ? mobileConfig : desktopConfig;
        }
        function createWilsonGraph(indices, container, athleteInfo) {
          const responsive = getResponsiveConfig();
          const chartContainer = document.createElement("div");
          chartContainer.style.width = "100%";
          chartContainer.style.maxWidth = "100%";
          chartContainer.style.height = responsive.chart.height;
          chartContainer.style.position = "relative";
          chartContainer.style.boxSizing = "border-box";
          chartContainer.style.overflow = "hidden";
          const canvas = document.createElement("canvas");
          chartContainer.appendChild(canvas);
          container.appendChild(chartContainer);
          const ctx = canvas.getContext("2d");
          const chart = new Chart(ctx, {
            type: "line",
            data: {
              labels: indices.map((i) => i.parkruns),
              datasets: [
                {
                  label: athleteInfo,
                  data: indices.map((i) => ({
                    x: i.parkruns,
                    y: i.wilsonIndex,
                    event: i.event
                  })),
                  borderColor: getDatasetColor(0),
                  backgroundColor: "#2b223d"
                }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: "Wilson Index",
                    font: {
                      size: responsive.chart.fonts.axisTitle
                    }
                  },
                  ticks: {
                    font: {
                      size: responsive.chart.fonts.axisTicks
                    }
                  },
                  suggestedMax: Math.ceil(Math.max(...indices.map((i) => i.wilsonIndex)) * 1.1)
                  // Add 10% padding
                },
                x: {
                  title: {
                    display: true,
                    text: "parkruns",
                    font: {
                      size: responsive.chart.fonts.axisTitle
                    }
                  },
                  ticks: {
                    font: {
                      size: responsive.chart.fonts.axisTicks
                    }
                  },
                  min: 0,
                  suggestedMax: Math.ceil(indices.length * 1.1)
                  // Initial padding
                }
              },
              plugins: {
                title: {
                  display: true,
                  text: "Wilson Index Progress",
                  font: {
                    size: responsive.chart.fonts.title
                  }
                },
                legend: {
                  labels: {
                    font: {
                      size: responsive.chart.fonts.legend
                    }
                  }
                },
                tooltip: {
                  callbacks: {
                    label: function(context) {
                      const point = context.raw;
                      return [`Wilson Index: ${point.y}`, `Event: ${point.event}`];
                    }
                  },
                  titleFont: {
                    size: responsive.chart.fonts.tooltipTitle
                  },
                  bodyFont: {
                    size: responsive.chart.fonts.tooltipBody
                  }
                }
              }
            }
          });
          return chart;
        }
        async function fetchWithCache(uri, cacheKey, cacheTtlMs = 60 * 60 * 1e3) {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            const { data, timestamp } = JSON.parse(cached);
            const isFresh = Date.now() - timestamp < cacheTtlMs;
            if (isFresh) {
              return data;
            }
          }
          return fetch(uri).then((response) => {
            if (!response.ok) {
              throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
            }
            return response.text();
          }).then((text) => {
            sessionStorage.setItem(
              cacheKey,
              JSON.stringify({
                data: text,
                timestamp: Date.now()
              })
            );
            return text;
          }).catch((error) => {
            console.error(`Error fetching ${uri}:`, error);
            if (cached) {
              console.warn("Using stale cached data after fetch failure");
              return JSON.parse(cached).data;
            }
            throw error;
          });
        }
        async function fetchFriendResults(athleteId) {
          const cacheKey = `parkrunner_${athleteId}_all`;
          const uri = `${window.location.origin}/parkrunner/${athleteId}/all/`;
          const text = await fetchWithCache(uri, cacheKey);
          const parser = new DOMParser();
          const doc = parser.parseFromString(text, "text/html");
          const table = findResultsTable(doc);
          if (!table) {
            console.error("Friend results table not found");
            return null;
          }
          const h2Element = doc.querySelector("h2");
          if (!h2Element) {
            console.error("Friend H2 element not found");
            return null;
          }
          const friendInfo = extractAthleteInfo(h2Element);
          if (!friendInfo) {
            console.error("Could not extract friend athlete info");
            return null;
          }
          const friendEvents = extractEventDetails(table);
          const friendIndices = calculateWilsonIndexOverTime(friendEvents);
          return { friendIndices, friendInfo };
        }
        function createComparisonUI(container, onCompare) {
          const responsive = getResponsiveConfig();
          const form = document.createElement("form");
          form.style.marginBottom = responsive.form.marginBottom;
          form.style.textAlign = "center";
          form.style.display = responsive.form.layout.display;
          form.style.flexDirection = responsive.form.layout.flexDirection;
          form.style.gap = responsive.form.layout.gap;
          form.style.alignItems = responsive.form.layout.alignItems;
          const input = document.createElement("input");
          input.style.width = responsive.form.input.width;
          input.style.maxWidth = responsive.form.input.maxWidth;
          input.type = "text";
          input.placeholder = "Enter friend's athlete ID (e.g. A507)";
          input.style.padding = responsive.form.input.padding;
          input.style.marginRight = responsive.form.input.marginRight;
          input.style.borderRadius = "3px";
          input.style.border = "1px solid #ffa300";
          input.style.backgroundColor = "#2b223d";
          input.style.color = "#ffa300";
          input.style.fontSize = responsive.typography.input;
          const button = document.createElement("button");
          button.textContent = "Compare";
          button.style.padding = responsive.form.button.padding;
          button.style.width = responsive.form.button.width;
          button.style.maxWidth = responsive.form.button.maxWidth;
          button.style.backgroundColor = "#ffa300";
          button.style.color = "#2b223d";
          button.style.border = "none";
          button.style.borderRadius = "3px";
          button.style.cursor = "pointer";
          button.style.fontSize = responsive.typography.button;
          button.style.fontWeight = "bold";
          form.appendChild(input);
          form.appendChild(button);
          form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const athleteId = input.value.trim().replace(/^[aA]/, "");
            if (!athleteId) return;
            button.disabled = true;
            button.textContent = "Loading...";
            try {
              const { friendIndices, friendInfo } = await fetchFriendResults(athleteId);
              onCompare(friendIndices, friendInfo);
            } catch (error) {
              console.error("Failed to fetch friend's results:", error);
              alert("Failed to fetch friend's results. Please check the ID and try again.");
            } finally {
              button.disabled = false;
              button.textContent = "Compare";
            }
          });
          container.insertBefore(form, container.firstChild);
        }
        function updateChart(chart, friendIndices, friendInfo) {
          const datasetIndex = chart.data.datasets.length;
          const friendDataset = {
            label: friendInfo,
            data: friendIndices.map((i) => ({
              x: i.parkruns,
              y: i.wilsonIndex,
              event: i.event
            })),
            borderColor: getDatasetColor(datasetIndex),
            backgroundColor: "#2b223d"
          };
          chart.data.datasets.push(friendDataset);
          chart.update();
          const maxParkruns = Math.max(
            ...chart.data.datasets.flatMap((dataset) => dataset.data.map((d) => d.x))
          );
          const maxWilsonIndex = Math.max(
            ...chart.data.datasets.flatMap((dataset) => dataset.data.map((d) => d.y))
          );
          chart.options.scales.x.suggestedMax = Math.ceil(maxParkruns * 1.1);
          chart.options.scales.y.suggestedMax = Math.ceil(maxWilsonIndex * 1.1);
          chart.update();
        }
        function extractAthleteInfo(h2Element) {
          return h2Element.textContent.trim();
        }
        function getDatasetColor(index) {
          const colors = [
            "#FFA300",
            "#90EE90",
            "#FF69B4",
            "#4169E1",
            "#FFD700",
            "#9370DB",
            "#20B2AA",
            "#FF6347",
            "#DDA0DD",
            "#00CED1"
          ];
          return colors[index % colors.length];
        }
        function displayWilsonIndex() {
          const table = findResultsTable(document);
          if (!table) {
            console.error("Results table not found");
            return;
          }
          const h2Element = document.querySelector("h2");
          if (!h2Element) {
            console.error("H2 element not found");
            return;
          }
          const athleteInfo = extractAthleteInfo(h2Element);
          if (!athleteInfo) {
            console.error("Could not extract athlete info");
            return;
          }
          const eventDetails = extractEventDetails(table);
          const wilsonIndex = calculateWilsonIndex(eventDetails);
          const wilsonIndices = calculateWilsonIndexOverTime(eventDetails);
          if (h2Element) {
            const responsive = getResponsiveConfig();
            const container = document.createElement("div");
            container.id = "w-index-display";
            container.style.width = "100%";
            container.style.maxWidth = "800px";
            container.style.margin = `${responsive.container.marginTop} auto`;
            container.style.backgroundColor = "#2b223d";
            container.style.padding = responsive.container.padding;
            container.style.borderRadius = "5px";
            const wilsonElement = document.createElement("div");
            wilsonElement.textContent = `Wilson index: ${wilsonIndex}`;
            wilsonElement.style.fontSize = responsive.typography.wilsonIndex;
            wilsonElement.style.color = "#ffa300";
            wilsonElement.style.fontWeight = "bold";
            wilsonElement.style.marginBottom = responsive.spacing.small;
            wilsonElement.style.textAlign = "center";
            container.appendChild(wilsonElement);
            const chartInstance = createWilsonGraph(wilsonIndices, container, athleteInfo);
            createComparisonUI(container, async (friendIndices, friendInfo) => {
              updateChart(chartInstance, friendIndices, friendInfo);
            });
            attachPanel(container, {
              id: "w-index-display",
              label: "Wilson",
              insertionPoint: findInsertionPoint(),
              storageKey: "parkrun-all-results-selected-panel"
            });
          }
        }
        if (typeof module !== "undefined" && module.exports && typeof globalThis !== "undefined" && globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
          module.exports = {
            calculateWilsonIndex,
            calculateWilsonIndexOverTime,
            extractEventDetails,
            findResultsTable
          };
        } else {
          displayWilsonIndex();
        }
      })();
    }
  });
  require_w_index_user();
})();
