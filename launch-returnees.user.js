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

function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var r, e, o = "function" == typeof Symbol ? Symbol : {}, n = o.iterator || "@@iterator", a = o.toStringTag || "@@toStringTag"; function i(o, n, a, i) { var u = n && n.prototype instanceof Generator ? n : Generator, f = Object.create(u.prototype); return _regeneratorDefine2(f, "_invoke", function (t, o, n) { var a, i, u, f = 0, p = n || [], y = !1, G = { p: 0, n: 0, v: r, a: l, f: l.bind(r, 4), d: function d(t, e) { return a = t, i = 0, u = r, G.n = e, c; } }; function l(t, o) { for (i = t, u = o, e = 0; !y && f && !n && e < p.length; e++) { var n, a = p[e], l = G.p, F = a[2]; t > 3 ? (n = F === o) && (u = a[(i = a[4]) ? 5 : (i = 3, 3)], a[4] = a[5] = r) : a[0] <= l && ((n = t < 2 && l < a[1]) ? (i = 0, G.v = o, G.n = a[1]) : l < F && (n = t < 3 || a[0] > o || o > F) && (a[4] = t, a[5] = o, G.n = F, i = 0)); } if (n || t > 1) return c; throw y = !0, o; } return function (n, p, F) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && l(p, F), i = p, u = F; (e = i < 2 ? r : u) || !y;) { a || (i ? (i > 1 && (G.n = i < 3 ? -1 : u), l(i, u)) : G.v = u); try { if (f = 2, a) { if (i || (n = "next"), e = a[n]) { if (!(e = e.call(a, u))) throw TypeError("iterator result is not an object"); if (!e.done) return e; u = e.value, i < 2 && (i = 0); } else 1 === i && (e = a.return) && e.call(a), i < 2 && (u = TypeError("The iterator does not provide a '" + n + "' method"), i = 1); a = r; } else if ((e = (y = G.n < 0) ? u : t.call(o, G)) !== c) break; } catch (t) { a = r, i = 1, u = t; } finally { f = 1; } } return { value: e, done: y }; }; }(o, a, i), !0), f; } var c = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} e = Object.getPrototypeOf; var u = [][n] ? e(e([][n]())) : (_regeneratorDefine2(e = {}, n, function () { return this; }), e), f = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(u); function p(r) { return Object.setPrototypeOf ? Object.setPrototypeOf(r, GeneratorFunctionPrototype) : (r.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(r, a, "GeneratorFunction")), r.prototype = Object.create(f), r; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(f, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, a, "GeneratorFunction"), _regeneratorDefine2(f), _regeneratorDefine2(f, a, "Generator"), _regeneratorDefine2(f, n, function () { return this; }), _regeneratorDefine2(f, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: p }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }


_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
  'use strict';

  var STYLES, CACHE_TTL_MS, extractCurrentPageParticipants, fetchEventParticipants, _fetchEventParticipants, insertAfterTitle, createHeader, createNoReturneesMessage, createReturneeListItem, createReturneesList, createContainer, displayReturnees, isLaunchEvent, init, _init;
  return _regenerator().w(function (_context3) {
    while (1) switch (_context3.n) {
      case 0:
        _init = function _init3() {
          _init = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
            var _overrides$pathname, _overrides$origin;
            var overrides,
              pathname,
              origin,
              locationMatch,
              location,
              launchEventUrl,
              currentParticipants,
              launchParticipants,
              returnees,
              _args2 = arguments;
            return _regenerator().w(function (_context2) {
              while (1) switch (_context2.n) {
                case 0:
                  overrides = _args2.length > 0 && _args2[0] !== undefined ? _args2[0] : {};
                  pathname = (_overrides$pathname = overrides.pathname) !== null && _overrides$pathname !== void 0 ? _overrides$pathname : window.location.pathname;
                  if (/\/results\/\d{4}-\d{2}-\d{2}\/?$/.test(pathname)) {
                    _context2.n = 1;
                    break;
                  }
                  return _context2.a(2);
                case 1:
                  if (!isLaunchEvent(document)) {
                    _context2.n = 2;
                    break;
                  }
                  return _context2.a(2);
                case 2:
                  origin = (_overrides$origin = overrides.origin) !== null && _overrides$origin !== void 0 ? _overrides$origin : window.location.origin;
                  locationMatch = pathname.match(/\/([^/]+)\/results\/\d{4}-\d{2}-\d{2}/);
                  location = locationMatch[1];
                  launchEventUrl = "".concat(origin, "/").concat(location, "/results/1/");
                  currentParticipants = extractCurrentPageParticipants();
                  _context2.n = 3;
                  return fetchEventParticipants(launchEventUrl);
                case 3:
                  launchParticipants = _context2.v;
                  returnees = _toConsumableArray(currentParticipants.keys()).filter(function (id) {
                    return launchParticipants.has(id);
                  });
                  displayReturnees(returnees, currentParticipants, launchParticipants, origin);
                case 4:
                  return _context2.a(2);
              }
            }, _callee2);
          }));
          return _init.apply(this, arguments);
        };
        init = function _init2() {
          return _init.apply(this, arguments);
        };
        isLaunchEvent = function _isLaunchEvent(doc) {
          var dateSpan = doc.querySelector('h3 span.format-date');
          var heading = dateSpan === null || dateSpan === void 0 ? void 0 : dateSpan.closest('h3');
          if (!heading) {
            return false;
          }
          var spans = heading.querySelectorAll('span');
          var lastSpan = spans[spans.length - 1];
          return (lastSpan === null || lastSpan === void 0 ? void 0 : lastSpan.textContent.trim()) === '#1';
        };
        displayReturnees = function _displayReturnees(returnees, currentParticipants, launchParticipants, origin) {
          var container = createContainer();
          var heading = createHeader('Participants Who Attended the Launch Event');
          container.appendChild(heading);
          if (returnees.length === 0) {
            var message = createNoReturneesMessage('No attendees from the launch event were present at the latest event.');
            container.appendChild(message);
          } else {
            var list = createReturneesList(returnees, currentParticipants, launchParticipants, origin);
            container.appendChild(list);
          }
          insertAfterTitle(container);
        };
        createContainer = function _createContainer() {
          var container = document.createElement('div');
          container.id = 'parkrun-launch-returnees';
          container.style.width = '100%';
          container.style.maxWidth = '800px';
          container.style.margin = '20px auto';
          container.style.padding = '15px';
          container.style.backgroundColor = STYLES.backgroundColor;
          container.style.borderRadius = '8px';
          container.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
          container.style.color = STYLES.textColor;
          return container;
        };
        createReturneesList = function _createReturneesList(returnees, currentParticipants, launchParticipants, origin) {
          var listContainer = document.createElement('div');
          listContainer.style.maxHeight = '400px';
          listContainer.style.overflow = 'auto';
          var list = document.createElement('ul');
          list.style.listStyleType = 'none';
          list.style.padding = '0';
          list.style.margin = '0';
          list.style.textAlign = 'center';
          returnees.forEach(function (id) {
            var listItem = createReturneeListItem(id, currentParticipants, launchParticipants, origin);
            list.appendChild(listItem);
          });
          listContainer.appendChild(list);
          return listContainer;
        };
        createReturneeListItem = function _createReturneeListIt(id, currentParticipants, launchParticipants, origin) {
          var li = document.createElement('li');
          var link = document.createElement('a');
          link.href = "".concat(origin, "/parkrunner/").concat(id, "/");
          link.target = '_blank';
          var name = currentParticipants.get(id) || launchParticipants.get(id) || "Unknown parkrunner";
          link.textContent = "".concat(name, " (A").concat(id, ")");
          link.style.color = STYLES.linkColor;
          link.style.textDecoration = 'none';
          li.appendChild(link);
          return li;
        };
        createNoReturneesMessage = function _createNoReturneesMes(message) {
          var messageElement = document.createElement('p');
          messageElement.textContent = message;
          messageElement.style.textAlign = 'center';
          messageElement.style.fontWeight = 'bold';
          return messageElement;
        };
        createHeader = function _createHeader(text) {
          var heading = document.createElement('h3');
          heading.textContent = text;
          heading.style.textAlign = 'center';
          heading.style.marginBottom = '15px';
          heading.style.color = STYLES.headerColor;
          return heading;
        };
        insertAfterTitle = function _insertAfterTitle(element) {
          var pageTitle = document.querySelector('h3');
          if (pageTitle && pageTitle.parentNode) {
            if (pageTitle.nextSibling) {
              pageTitle.parentNode.insertBefore(element, pageTitle.nextSibling);
            } else {
              pageTitle.parentNode.appendChild(element);
            }
          } else {
            document.body.insertBefore(element, document.body.firstChild);
          }
        };
        _fetchEventParticipants = function _fetchEventParticipan2() {
          _fetchEventParticipants = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(url) {
            var cacheKey, cachedData, _JSON$parse, data, timestamp, isFresh, response, html, parser, doc, links, participants, i, match, cacheData, _t;
            return _regenerator().w(function (_context) {
              while (1) switch (_context.p = _context.n) {
                case 0:
                  cacheKey = "parkrun-launch-returnees-".concat(url);
                  _context.p = 1;
                  // Check if we have cached data
                  cachedData = localStorage.getItem(cacheKey);
                  if (!cachedData) {
                    _context.n = 2;
                    break;
                  }
                  _JSON$parse = JSON.parse(cachedData), data = _JSON$parse.data, timestamp = _JSON$parse.timestamp;
                  isFresh = Date.now() - timestamp < CACHE_TTL_MS;
                  if (!isFresh) {
                    _context.n = 2;
                    break;
                  }
                  return _context.a(2, new Map(data));
                case 2:
                  _context.n = 3;
                  return fetch(url);
                case 3:
                  response = _context.v;
                  _context.n = 4;
                  return response.text();
                case 4:
                  html = _context.v;
                  parser = new DOMParser();
                  doc = parser.parseFromString(html, 'text/html');
                  links = doc.querySelectorAll('a[href*="/parkrunner/"]');
                  participants = new Map();
                  for (i = 0; i < links.length; i++) {
                    match = links[i].href.match(/\/parkrunner\/(\d+)/);
                    if (match) {
                      participants.set(match[1], links[i].textContent.trim());
                    }
                  }

                  // Cache the data
                  cacheData = {
                    data: Array.from(participants.entries()),
                    // Convert Map to array for serialization
                    timestamp: Date.now()
                  };
                  localStorage.setItem(cacheKey, JSON.stringify(cacheData));
                  return _context.a(2, participants);
                case 5:
                  _context.p = 5;
                  _t = _context.v;
                  console.error('Error fetching or parsing:', url, _t);
                  return _context.a(2, new Map());
              }
            }, _callee, null, [[1, 5]]);
          }));
          return _fetchEventParticipants.apply(this, arguments);
        };
        fetchEventParticipants = function _fetchEventParticipan(_x) {
          return _fetchEventParticipants.apply(this, arguments);
        };
        extractCurrentPageParticipants = function _extractCurrentPagePa() {
          var links = document.querySelectorAll('a[href*="/parkrunner/"]');
          var participants = new Map();
          for (var i = 0; i < links.length; i++) {
            var match = links[i].href.match(/\/parkrunner\/(\d+)/);
            if (match) {
              participants.set(match[1], links[i].textContent.trim());
            }
          }
          return participants;
        };
        if (!document.getElementById('parkrun-launch-returnees')) {
          _context3.n = 1;
          break;
        }
        return _context3.a(2);
      case 1:
        STYLES = {
          backgroundColor: '#2b223d',
          headerColor: '#FFA300',
          textColor: '#EEE',
          linkColor: '#53BA9D'
        };
        CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        /**
         * Extracts parkrunner IDs and names from the current page
         * @returns {Map} A map of parkrunner IDs to names
         */
        /**
         * Fetches and parses participants from a specific event with caching
         * @param {string} url - The URL of the event to fetch
         * @returns {Promise<Map>} A promise that resolves to a map of parkrunner IDs to names
         */
        /**
         * Inserts an element after the first h1 tag on the page
         * @param {HTMLElement} element - The element to insert
         */
        /**
         * Creates a header element with styled text
         * @param {string} text - The text for the header
         * @returns {HTMLElement} The created header element
         */
        /**
         * Creates a message element for when no returnees are found
         * @param {string} message - The message to display
         * @returns {HTMLElement} The created message element
         */
        /**
         * Creates a list item for a returnee
         * @param {string} id - The parkrunner ID
         * @param {Map} currentParticipants - Map of current participants
         * @param {Map} launchParticipants - Map of launch participants
         * @param {string} origin - The site origin URL
         * @returns {HTMLLIElement} The created list item
         */
        /**
         * Creates a list of returnees
         * @param {Array} returnees - Array of returnee IDs
         * @param {Map} currentParticipants - Map of current participants
         * @param {Map} launchParticipants - Map of launch participants
         * @param {string} origin - The site origin URL
         * @returns {HTMLUListElement} The created list
         */
        /**
         * Creates a container for the returnees display
         * @returns {HTMLElement} The created container
         */
        /**
         * Creates and displays UI showing launch returnees
         * @param {Array} returnees - Array of parkrunner IDs who attended both events
         * @param {Map} currentParticipants - Map of current event participants
         * @param {Map} launchParticipants - Map of launch event participants
         * @param {string} origin - The site origin URL
         */
        /**
         * Determines if the latest results page is the launch event (#1)
         * @param {Document} doc - The document to inspect
         * @returns {boolean} True if the page indicates event #1
         */
        /**
         * Main function to initialize the userscript
         */
        if (typeof module !== 'undefined' && module.exports) {
          module.exports = {
            extractCurrentPageParticipants: extractCurrentPageParticipants,
            fetchEventParticipants: fetchEventParticipants,
            displayReturnees: displayReturnees,
            isLaunchEvent: isLaunchEvent,
            init: init
          };
        } else {
          init();
        }
      case 2:
        return _context3.a(2);
    }
  }, _callee3);
}))();