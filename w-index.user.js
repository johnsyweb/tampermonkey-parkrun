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
// @version      1.2.6
// ==/UserScript==
// DO NOT EDIT - generated from src/ by scripts/build-scripts.js

function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var r, e, o = "function" == typeof Symbol ? Symbol : {}, n = o.iterator || "@@iterator", a = o.toStringTag || "@@toStringTag"; function i(o, n, a, i) { var u = n && n.prototype instanceof Generator ? n : Generator, f = Object.create(u.prototype); return _regeneratorDefine2(f, "_invoke", function (t, o, n) { var a, i, u, f = 0, p = n || [], y = !1, G = { p: 0, n: 0, v: r, a: l, f: l.bind(r, 4), d: function d(t, e) { return a = t, i = 0, u = r, G.n = e, c; } }; function l(t, o) { for (i = t, u = o, e = 0; !y && f && !n && e < p.length; e++) { var n, a = p[e], l = G.p, F = a[2]; t > 3 ? (n = F === o) && (u = a[(i = a[4]) ? 5 : (i = 3, 3)], a[4] = a[5] = r) : a[0] <= l && ((n = t < 2 && l < a[1]) ? (i = 0, G.v = o, G.n = a[1]) : l < F && (n = t < 3 || a[0] > o || o > F) && (a[4] = t, a[5] = o, G.n = F, i = 0)); } if (n || t > 1) return c; throw y = !0, o; } return function (n, p, F) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && l(p, F), i = p, u = F; (e = i < 2 ? r : u) || !y;) { a || (i ? (i > 1 && (G.n = i < 3 ? -1 : u), l(i, u)) : G.v = u); try { if (f = 2, a) { if (i || (n = "next"), e = a[n]) { if (!(e = e.call(a, u))) throw TypeError("iterator result is not an object"); if (!e.done) return e; u = e.value, i < 2 && (i = 0); } else 1 === i && (e = a.return) && e.call(a), i < 2 && (u = TypeError("The iterator does not provide a '" + n + "' method"), i = 1); a = r; } else if ((e = (y = G.n < 0) ? u : t.call(o, G)) !== c) break; } catch (t) { a = r, i = 1, u = t; } finally { f = 1; } } return { value: e, done: y }; }; }(o, a, i), !0), f; } var c = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} e = Object.getPrototypeOf; var u = [][n] ? e(e([][n]())) : (_regeneratorDefine2(e = {}, n, function () { return this; }), e), f = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(u); function p(r) { return Object.setPrototypeOf ? Object.setPrototypeOf(r, GeneratorFunctionPrototype) : (r.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(r, a, "GeneratorFunction")), r.prototype = Object.create(f), r; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(f, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, a, "GeneratorFunction"), _regeneratorDefine2(f), _regeneratorDefine2(f, a, "Generator"), _regeneratorDefine2(f, n, function () { return this; }), _regeneratorDefine2(f, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: p }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _createForOfIteratorHelper(e, t) { var _n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n) { if (Array.isArray(e) || (_n = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n && (e = _n); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, u, i = !0; return { s: function s() { _n = _n.call(e); }, n: function n() { i = !0; var r = _n.next(); return r.done ? { done: !0 } : { value: r.value, done: i = !1 }; }, e: function e(r) { a = !0, u = r; }, f: function f() { try { i || null == _n.return || _n.return(); } finally { if (a) throw u; } } }; }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }


(function () {
  'use strict';

  /**
   * Finds the last results table with a specified number of columns
   * @param {Document} document - The document object to search in
   * @param {number} [columnCount=7] - Required number of columns
   * @returns {HTMLTableElement|null} The matching table or null if not found
   */
  function findResultsTable(document) {
    var columnCount = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 7;
    var tables = document.querySelectorAll('[id="results"]');
    var matchingTable = null;
    var _iterator = _createForOfIteratorHelper(tables),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var table = _step.value;
        var firstRow = table.querySelector('tr');
        if (firstRow) {
          var columns = firstRow.querySelectorAll('th, td').length;
          if (columns === columnCount) {
            matchingTable = table;
            break;
          }
        }
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
    return matchingTable;
  }
  function extractEventDetails(table) {
    var rows = Array.from(table.querySelectorAll('tbody > tr'));
    return rows.reverse().map(function (row) {
      var eventName = row.querySelector('td:nth-child(1)').textContent.trim();
      var eventDate = row.querySelector('td:nth-child(2)').textContent.trim();
      var eventNumber = row.querySelector('td:nth-child(3)').textContent.trim();
      return {
        eventName: eventName,
        eventDate: eventDate,
        eventNumber: parseInt(eventNumber, 10)
      };
    });
  }

  /**
   * Calculates the Wilson index, which represents the highest consecutive number of parkrun events
   * completed starting from 1. It iterates through the sorted event numbers and increments the index
   * as long as the next event number matches the expected value.
   *
   * @param {Array} events - An array of event objects containing event numbers.
   * @returns {number} The calculated Wilson index.
   */
  function calculateWilsonIndex(events) {
    var wilsonIndex = 0;
    var eventNumbers = events.map(function (e) {
      return e.eventNumber;
    }).sort(function (a, b) {
      return a - b;
    });
    var _iterator2 = _createForOfIteratorHelper(eventNumbers),
      _step2;
    try {
      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
        var eventNumber = _step2.value;
        if (eventNumber >= wilsonIndex + 2) {
          break;
        } else if (eventNumber === wilsonIndex + 1) {
          wilsonIndex++;
        }
      }
    } catch (err) {
      _iterator2.e(err);
    } finally {
      _iterator2.f();
    }
    return wilsonIndex;
  }
  function calculateWilsonIndexOverTime(events) {
    var wilsonIndices = [];
    for (var i = 0; i < events.length; i++) {
      var subset = events.slice(0, i + 1);
      var parkruns = i + 1;
      var event = "".concat(events[i].eventName, " # ").concat(events[i].eventNumber, " on ").concat(events[i].eventDate);
      var wilsonIndex = calculateWilsonIndex(subset);
      wilsonIndices.push({
        parkruns: parkruns,
        event: event,
        wilsonIndex: wilsonIndex
      });
    }
    return wilsonIndices;
  }
  function getResponsiveConfig() {
    var mobileConfig = {
      isMobile: true,
      spacing: {
        small: '10px',
        medium: '15px'
      },
      container: {
        padding: '10px',
        marginTop: '10px'
      },
      typography: {
        wilsonIndex: '1.2em',
        input: '16px',
        button: '16px'
      },
      chart: {
        height: '250px',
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
        marginBottom: '10px',
        input: {
          width: 'calc(100% - 20px)',
          maxWidth: '300px',
          padding: '8px',
          marginRight: '0'
        },
        button: {
          padding: '8px 15px',
          width: 'calc(100% - 20px)',
          maxWidth: '300px'
        },
        layout: {
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          alignItems: 'center'
        }
      }
    };
    var desktopConfig = {
      isMobile: false,
      spacing: {
        small: '20px',
        medium: '20px'
      },
      container: {
        padding: '20px',
        marginTop: '20px'
      },
      typography: {
        wilsonIndex: '1.5em',
        input: 'inherit',
        button: 'inherit'
      },
      chart: {
        height: '300px',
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
        marginBottom: '20px',
        input: {
          width: '300px',
          maxWidth: '300px',
          padding: '5px',
          marginRight: '10px'
        },
        button: {
          padding: '5px 10px',
          width: 'auto',
          maxWidth: 'none'
        },
        layout: {
          display: 'block',
          flexDirection: 'row',
          gap: '0',
          alignItems: 'flex-start'
        }
      }
    };
    var isMobile = window.innerWidth < 768;
    return isMobile ? mobileConfig : desktopConfig;
  }
  function createWilsonGraph(indices, container, athleteInfo) {
    var responsive = getResponsiveConfig();
    var chartContainer = document.createElement('div');
    chartContainer.style.width = '100%';
    chartContainer.style.maxWidth = '100%';
    chartContainer.style.height = responsive.chart.height;
    chartContainer.style.position = 'relative';
    chartContainer.style.boxSizing = 'border-box';
    chartContainer.style.overflow = 'hidden';
    var canvas = document.createElement('canvas');
    chartContainer.appendChild(canvas);
    container.appendChild(chartContainer);
    var ctx = canvas.getContext('2d');
    // eslint-disable-next-line no-undef
    var chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: indices.map(function (i) {
          return i.parkruns;
        }),
        datasets: [{
          label: athleteInfo,
          data: indices.map(function (i) {
            return {
              x: i.parkruns,
              y: i.wilsonIndex,
              event: i.event
            };
          }),
          borderColor: getDatasetColor(0),
          backgroundColor: '#2b223d'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Wilson Index',
              font: {
                size: responsive.chart.fonts.axisTitle
              }
            },
            ticks: {
              font: {
                size: responsive.chart.fonts.axisTicks
              }
            },
            suggestedMax: Math.ceil(_callSpread(Math.max, Math, _toConsumableArray(indices.map(function (i) {
              return i.wilsonIndex;
            }))) * 1.1) // Add 10% padding
          },
          x: {
            title: {
              display: true,
              text: 'parkruns',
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
            suggestedMax: Math.ceil(indices.length * 1.1) // Initial padding
          }
        },
        plugins: {
          title: {
            display: true,
            text: 'Wilson Index Progress',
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
              label: function label(context) {
                var point = context.raw;
                return ["Wilson Index: ".concat(point.y), "Event: ".concat(point.event)];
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

  /**
   * Fetches text content from a URI with caching support
   * @param {string} uri - The URI to fetch from
   * @param {string} cacheKey - The key to use for caching
   * @param {number} [cacheTtlMs=3600000] - Cache TTL in milliseconds (default: 1 hour)
   * @returns {Promise<string>} - The fetched text content
   */
  function fetchWithCache(_x, _x2) {
    return _fetchWithCache.apply(this, arguments);
  }
  function _fetchWithCache() {
    _fetchWithCache = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(uri, cacheKey) {
      var cacheTtlMs,
        cached,
        _JSON$parse,
        data,
        timestamp,
        isFresh,
        _args3 = arguments;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.n) {
          case 0:
            cacheTtlMs = _args3.length > 2 && _args3[2] !== undefined ? _args3[2] : 60 * 60 * 1000;
            cached = sessionStorage.getItem(cacheKey);
            if (!cached) {
              _context3.n = 1;
              break;
            }
            _JSON$parse = JSON.parse(cached), data = _JSON$parse.data, timestamp = _JSON$parse.timestamp;
            isFresh = Date.now() - timestamp < cacheTtlMs;
            if (!isFresh) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2, data);
          case 1:
            return _context3.a(2, fetch(uri).then(function (response) {
              if (!response.ok) {
                throw new Error("Failed to fetch: ".concat(response.status, " ").concat(response.statusText));
              }
              return response.text();
            }).then(function (text) {
              sessionStorage.setItem(cacheKey, JSON.stringify({
                data: text,
                timestamp: Date.now()
              }));
              return text;
            }).catch(function (error) {
              console.error("Error fetching ".concat(uri, ":"), error);
              if (cached) {
                console.warn('Using stale cached data after fetch failure');
                return JSON.parse(cached).data;
              }
              throw error;
            }));
        }
      }, _callee3);
    }));
    return _fetchWithCache.apply(this, arguments);
  }
  function fetchFriendResults(_x3) {
    return _fetchFriendResults.apply(this, arguments);
  }
  function _fetchFriendResults() {
    _fetchFriendResults = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(athleteId) {
      var cacheKey, uri, text, parser, doc, table, h2Element, friendInfo, friendEvents, friendIndices;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.n) {
          case 0:
            cacheKey = "parkrunner_".concat(athleteId, "_all");
            uri = "".concat(window.location.origin, "/parkrunner/").concat(athleteId, "/all/");
            _context4.n = 1;
            return fetchWithCache(uri, cacheKey);
          case 1:
            text = _context4.v;
            parser = new DOMParser();
            doc = parser.parseFromString(text, 'text/html');
            table = findResultsTable(doc);
            if (table) {
              _context4.n = 2;
              break;
            }
            console.error('Friend results table not found');
            return _context4.a(2, null);
          case 2:
            h2Element = doc.querySelector('h2');
            if (h2Element) {
              _context4.n = 3;
              break;
            }
            console.error('Friend H2 element not found');
            return _context4.a(2, null);
          case 3:
            friendInfo = extractAthleteInfo(h2Element);
            if (friendInfo) {
              _context4.n = 4;
              break;
            }
            console.error('Could not extract friend athlete info');
            return _context4.a(2, null);
          case 4:
            friendEvents = extractEventDetails(table);
            friendIndices = calculateWilsonIndexOverTime(friendEvents);
            return _context4.a(2, {
              friendIndices: friendIndices,
              friendInfo: friendInfo
            });
        }
      }, _callee4);
    }));
    return _fetchFriendResults.apply(this, arguments);
  }
  function createComparisonUI(container, onCompare) {
    var responsive = getResponsiveConfig();
    var form = document.createElement('form');
    form.style.marginBottom = responsive.form.marginBottom;
    form.style.textAlign = 'center';
    form.style.display = responsive.form.layout.display;
    form.style.flexDirection = responsive.form.layout.flexDirection;
    form.style.gap = responsive.form.layout.gap;
    form.style.alignItems = responsive.form.layout.alignItems;
    var input = document.createElement('input');
    input.style.width = responsive.form.input.width;
    input.style.maxWidth = responsive.form.input.maxWidth;
    input.type = 'text';
    input.placeholder = "Enter friend's athlete ID (e.g. A507)";
    input.style.padding = responsive.form.input.padding;
    input.style.marginRight = responsive.form.input.marginRight;
    input.style.borderRadius = '3px';
    input.style.border = '1px solid #ffa300';
    input.style.backgroundColor = '#2b223d';
    input.style.color = '#ffa300';
    input.style.fontSize = responsive.typography.input;
    var button = document.createElement('button');
    button.textContent = 'Compare';
    button.style.padding = responsive.form.button.padding;
    button.style.width = responsive.form.button.width;
    button.style.maxWidth = responsive.form.button.maxWidth;
    button.style.backgroundColor = '#ffa300';
    button.style.color = '#2b223d';
    button.style.border = 'none';
    button.style.borderRadius = '3px';
    button.style.cursor = 'pointer';
    button.style.fontSize = responsive.typography.button;
    button.style.fontWeight = 'bold';
    form.appendChild(input);
    form.appendChild(button);
    form.addEventListener('submit', /*#__PURE__*/function () {
      var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(e) {
        var athleteId, _yield$fetchFriendRes, friendIndices, friendInfo, _t;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              e.preventDefault();
              athleteId = input.value.trim().replace(/^[aA]/, '');
              if (athleteId) {
                _context.n = 1;
                break;
              }
              return _context.a(2);
            case 1:
              button.disabled = true;
              button.textContent = 'Loading...';
              _context.p = 2;
              _context.n = 3;
              return fetchFriendResults(athleteId);
            case 3:
              _yield$fetchFriendRes = _context.v;
              friendIndices = _yield$fetchFriendRes.friendIndices;
              friendInfo = _yield$fetchFriendRes.friendInfo;
              onCompare(friendIndices, friendInfo);
              _context.n = 5;
              break;
            case 4:
              _context.p = 4;
              _t = _context.v;
              console.error("Failed to fetch friend's results:", _t);
              alert("Failed to fetch friend's results. Please check the ID and try again.");
            case 5:
              _context.p = 5;
              button.disabled = false;
              button.textContent = 'Compare';
              return _context.f(5);
            case 6:
              return _context.a(2);
          }
        }, _callee, null, [[2, 4, 5, 6]]);
      }));
      return function (_x4) {
        return _ref.apply(this, arguments);
      };
    }());
    container.insertBefore(form, container.firstChild);
  }
  function updateChart(chart, friendIndices, friendInfo) {
    var datasetIndex = chart.data.datasets.length;
    var friendDataset = {
      label: friendInfo,
      data: friendIndices.map(function (i) {
        return {
          x: i.parkruns,
          y: i.wilsonIndex,
          event: i.event
        };
      }),
      borderColor: getDatasetColor(datasetIndex),
      backgroundColor: '#2b223d'
    };
    chart.data.datasets.push(friendDataset);
    chart.update();
    var maxParkruns = _callSpread(Math.max, Math, _toConsumableArray(chart.data.datasets.flatMap(function (dataset) {
      return dataset.data.map(function (d) {
        return d.x;
      });
    })));
    var maxWilsonIndex = _callSpread(Math.max, Math, _toConsumableArray(chart.data.datasets.flatMap(function (dataset) {
      return dataset.data.map(function (d) {
        return d.y;
      });
    })));
    chart.options.scales.x.suggestedMax = Math.ceil(maxParkruns * 1.1);
    chart.options.scales.y.suggestedMax = Math.ceil(maxWilsonIndex * 1.1);
    chart.update();
  }
  function extractAthleteInfo(h2Element) {
    return h2Element.textContent.trim();
  }
  function getDatasetColor(index) {
    var colors = ['#FFA300', '#90EE90', '#FF69B4', '#4169E1', '#FFD700', '#9370DB', '#20B2AA', '#FF6347', '#DDA0DD', '#00CED1'];
    return colors[index % colors.length];
  }
  function displayWilsonIndex() {
    var table = findResultsTable(document);
    if (!table) {
      console.error('Results table not found');
      return;
    }
    var h2Element = document.querySelector('h2');
    if (!h2Element) {
      console.error('H2 element not found');
      return;
    }
    var athleteInfo = extractAthleteInfo(h2Element);
    if (!athleteInfo) {
      console.error('Could not extract athlete info');
      return;
    }
    var eventDetails = extractEventDetails(table);
    var wilsonIndex = calculateWilsonIndex(eventDetails);
    var wilsonIndices = calculateWilsonIndexOverTime(eventDetails);
    if (h2Element) {
      var responsive = getResponsiveConfig();
      var container = document.createElement('div');
      container.id = 'w-index-display';
      container.style.width = '100%';
      container.style.maxWidth = '800px';
      container.style.margin = "".concat(responsive.container.marginTop, " auto");
      container.style.backgroundColor = '#2b223d';
      container.style.padding = responsive.container.padding;
      container.style.borderRadius = '5px';
      var wilsonElement = document.createElement('div');
      wilsonElement.textContent = "Wilson index: ".concat(wilsonIndex);
      wilsonElement.style.fontSize = responsive.typography.wilsonIndex;
      wilsonElement.style.color = '#ffa300';
      wilsonElement.style.fontWeight = 'bold';
      wilsonElement.style.marginBottom = responsive.spacing.small;
      wilsonElement.style.textAlign = 'center';
      container.appendChild(wilsonElement);
      var chartInstance = createWilsonGraph(wilsonIndices, container, athleteInfo);
      createComparisonUI(container, /*#__PURE__*/function () {
        var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(friendIndices, friendInfo) {
          return _regenerator().w(function (_context2) {
            while (1) switch (_context2.n) {
              case 0:
                updateChart(chartInstance, friendIndices, friendInfo);
              case 1:
                return _context2.a(2);
            }
          }, _callee2);
        }));
        return function (_x5, _x6) {
          return _ref2.apply(this, arguments);
        };
      }());
      h2Element.parentNode.insertBefore(container, h2Element.nextSibling);
    }
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calculateWilsonIndex: calculateWilsonIndex,
      calculateWilsonIndexOverTime: calculateWilsonIndexOverTime,
      extractEventDetails: extractEventDetails,
      findResultsTable: findResultsTable
    };
  } else {
    displayWilsonIndex();
  }
})();