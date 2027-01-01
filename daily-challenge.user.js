// ==UserScript==
// @name         parkrun Daily Challenge
// @description  Calculates unofficial Daily Challenge progress from all-results finishes: a 5k or junior parkrun on every weekday of the week.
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
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/daily-challenge.user.js
// @version      0.1.0
// ==/UserScript==
// DO NOT EDIT - generated from src/ by scripts/build-scripts.js

function _callSpread(a, e, l) { return a.apply(e, l); }
function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }


(function () {
  'use strict';

  var WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var JS_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function parseDateDdMmYyyy(dateStr) {
    var _dateStr$split$map = dateStr.split('/').map(function (value) {
        return parseInt(value, 10);
      }),
      _dateStr$split$map2 = _slicedToArray(_dateStr$split$map, 3),
      day = _dateStr$split$map2[0],
      month = _dateStr$split$map2[1],
      year = _dateStr$split$map2[2];
    return new Date(year, month - 1, day);
  }
  function weekdayNameFromDate(dateStr) {
    return JS_WEEKDAYS[parseDateDdMmYyyy(dateStr).getDay()];
  }
  function isJuniorFinish(eventName, eventUrl) {
    return /junior/i.test(eventName) || /juniors/i.test(eventUrl || '');
  }
  function findResultsTable() {
    var tables = document.querySelectorAll('#results');
    return tables[tables.length - 1];
  }
  function finishFromRow(row) {
    var _cells$0$querySelecto;
    var cells = row.querySelectorAll('td');
    if (cells.length < 2) return null;
    var eventName = cells[0].textContent.trim();
    var date = cells[1].textContent.trim();
    if (!eventName || !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) return null;
    var eventUrl = ((_cells$0$querySelecto = cells[0].querySelector('a')) === null || _cells$0$querySelecto === void 0 ? void 0 : _cells$0$querySelecto.href) || '';
    return {
      eventName: eventName,
      date: date,
      junior: isJuniorFinish(eventName, eventUrl)
    };
  }
  function extractFinishes(table) {
    return Array.from(table.querySelectorAll('tr')).map(finishFromRow).filter(Boolean).sort(function (left, right) {
      return parseDateDdMmYyyy(left.date) - parseDateDdMmYyyy(right.date);
    });
  }
  function emptyDays() {
    return WEEKDAYS.reduce(function (days, weekday) {
      days[weekday] = {
        first: null,
        finishes: []
      };
      return days;
    }, {});
  }
  function calculateDailyChallenge(finishes) {
    var days = emptyDays();
    var dateOfCompletion = null;
    finishes.forEach(function (finish) {
      var weekday = weekdayNameFromDate(finish.date);
      days[weekday].finishes.push(finish);
      if (!days[weekday].first) {
        days[weekday].first = finish;
      }
      if (!dateOfCompletion && WEEKDAYS.every(function (day) {
        return days[day].first;
      })) {
        dateOfCompletion = finish.date;
      }
    });
    var completedCount = WEEKDAYS.filter(function (day) {
      return days[day].first;
    }).length;
    var fullWeeks = _callSpread(Math.min, Math, _toConsumableArray(WEEKDAYS.map(function (day) {
      return days[day].finishes.length;
    })));
    return {
      days: days,
      completedCount: completedCount,
      fullWeeks: fullWeeks,
      dateOfCompletion: dateOfCompletion,
      totalFinishes: finishes.length
    };
  }
  function initDailyChallenge() {
    var resultsTable = findResultsTable();
    if (!resultsTable) return;
    calculateDailyChallenge(extractFinishes(resultsTable));
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calculateDailyChallenge: calculateDailyChallenge,
      extractFinishes: extractFinishes,
      findResultsTable: findResultsTable,
      initDailyChallenge: initDailyChallenge,
      parseDateDdMmYyyy: parseDateDdMmYyyy,
      weekdayNameFromDate: weekdayNameFromDate
    };
  } else {
    initDailyChallenge();
  }
})();