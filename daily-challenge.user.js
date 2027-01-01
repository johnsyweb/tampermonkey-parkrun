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
// @version      0.1.0
// ==/UserScript==
// DO NOT EDIT - generated from src/ by scripts/build-scripts.js

function _callSpread(a, e, l) { return a.apply(e, l); }
function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _createForOfIteratorHelper(e, t) { var _n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n) { if (Array.isArray(e) || (_n = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n && (e = _n); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function s() { _n = _n.call(e); }, n: function n() { u = !0; var r = _n.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function e(r) { a = !0, i = r; }, f: function f() { try { if (!u) { var r = _n.return; if (null != r && (r = r.call(_n), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }


(function () {
  'use strict';

  var WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var JS_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var HINT = 'Monday to Friday usually come from Christmas Day, New Year’s Day, and national special days. Sunday can come from junior parkrun or a Sunday 5k. Junior parkrun finishes are for eligible 4–14 year olds only.';
  var COMPLETED_COLOUR = '#FFA300';
  var MISSING_COLOUR = '#008080';
  var PANEL_COLOUR = '#2b223d';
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
  function slashDateParts(dateStr) {
    var match = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(dateStr);
    if (!match) return null;
    return {
      first: parseInt(match[1], 10),
      second: parseInt(match[2], 10),
      year: parseInt(match[3], 10)
    };
  }
  function fullYear(year) {
    if (year >= 100) return year;
    return year + (year < 50 ? 2000 : 1900);
  }
  function inferDateOrder(dates) {
    var _iterator = _createForOfIteratorHelper(dates),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var date = _step.value;
        var parts = slashDateParts(date);
        if (!parts) continue;
        if (parts.first > 12) return 'dmy';
        if (parts.second > 12) return 'mdy';
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
    return 'dmy';
  }
  function parseSlashDate(dateStr, order) {
    var parts = slashDateParts(dateStr);
    if (!parts) return null;
    var day = order === 'mdy' ? parts.second : parts.first;
    var month = order === 'mdy' ? parts.first : parts.second;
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
    return /junior/i.test(eventName) || /juniors/i.test(eventUrl || '');
  }
  function findResultsTable() {
    var tables = document.querySelectorAll('#results');
    return tables[tables.length - 1];
  }
  function ensureWeekdayStyles() {
    if (document.getElementById('daily-challenge-weekday-style')) return;
    var style = document.createElement('style');
    style.id = 'daily-challenge-weekday-style';
    style.textContent = '.daily-challenge-weekday::after{content:" (" attr(data-daily-weekday) ")";white-space:nowrap;}';
    document.head.appendChild(style);
  }
  function readFinishDate(dateCell) {
    return (dateCell.querySelector('.format-date') || dateCell).textContent.trim();
  }
  function annotateDateCell(dateCell, date, parsedDate) {
    var weekday = weekdayNameFromParsedDate(parsedDate);
    var target = dateCell.querySelector('a') || dateCell;
    target.classList.add('daily-challenge-weekday');
    target.dataset.dailyWeekday = weekday;
    target.setAttribute('aria-label', "".concat(date, ", ").concat(weekday));
  }
  function finishFromRow(row, order) {
    var _cells$0$querySelecto, _cells$;
    var cells = row.querySelectorAll('td');
    if (cells.length < 2) return null;
    var eventName = cells[0].textContent.trim();
    var date = readFinishDate(cells[1]);
    var parsedDate = parseSlashDate(date, order);
    if (!eventName || !parsedDate) return null;
    annotateDateCell(cells[1], date, parsedDate);
    var eventUrl = ((_cells$0$querySelecto = cells[0].querySelector('a')) === null || _cells$0$querySelecto === void 0 ? void 0 : _cells$0$querySelecto.href) || '';
    var eventNumber = ((_cells$ = cells[2]) === null || _cells$ === void 0 ? void 0 : _cells$.textContent.trim()) || '';
    return {
      eventName: eventName,
      date: date,
      eventNumber: eventNumber,
      junior: isJuniorFinish(eventName, eventUrl)
    };
  }
  function extractFinishes(table) {
    var rows = Array.from(table.querySelectorAll('tr'));
    var order = inferDateOrder(rows.map(function (row) {
      var cells = row.querySelectorAll('td');
      return cells.length >= 2 ? readFinishDate(cells[1]) : '';
    }));
    return rows.map(function (row) {
      return finishFromRow(row, order);
    }).filter(Boolean).sort(function (left, right) {
      return parseSlashDate(left.date, order) - parseSlashDate(right.date, order);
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
  function completionEventLabel(finish) {
    return finish.eventNumber ? "".concat(finish.eventName, " # ").concat(finish.eventNumber) : finish.eventName;
  }
  function calculateDailyChallenge(finishes) {
    var days = emptyDays();
    var completionFinish = null;
    var order = inferDateOrder(finishes.map(function (finish) {
      return finish.date;
    }));
    finishes.forEach(function (finish) {
      var weekday = weekdayNameFromParsedDate(parseSlashDate(finish.date, order));
      days[weekday].finishes.push(finish);
      if (!days[weekday].first) {
        days[weekday].first = finish;
      }
      if (!completionFinish && WEEKDAYS.every(function (day) {
        return days[day].first;
      })) {
        completionFinish = finish;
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
      dateOfCompletion: completionFinish ? completionFinish.date : null,
      completionEvent: completionFinish ? completionEventLabel(completionFinish) : null,
      totalFinishes: finishes.length
    };
  }
  function popupFinishesForDay(finishes, fullWeeks) {
    var limit = Math.max(fullWeeks, 1);
    return {
      shown: finishes.slice(0, limit),
      remaining: Math.max(0, finishes.length - limit)
    };
  }
  function isMobileViewport() {
    return window.innerWidth < 768;
  }
  function createDailyContainer(data) {
    var mobile = isMobileViewport();
    var container = document.createElement('div');
    container.className = 'parkrun-daily-container';
    container.id = 'daily-challenge-display';
    container.style.width = '100%';
    container.style.maxWidth = '800px';
    container.style.margin = mobile ? '10px auto' : '20px auto';
    container.style.padding = mobile ? '10px' : '20px';
    container.style.backgroundColor = PANEL_COLOUR;
    container.style.borderRadius = '8px';
    container.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    container.style.color = '#e0e0e0';
    container.style.textAlign = 'center';
    container.appendChild(createHeading(mobile));
    container.appendChild(createStats(data, mobile));
    container.appendChild(createHint(mobile));
    container.appendChild(createWeekStrip(data, mobile));
    addDownloadButton(container, mobile);
    return container;
  }
  function createHeading(mobile) {
    var heading = document.createElement('h3');
    heading.textContent = 'Daily Challenge';
    heading.style.marginBottom = mobile ? '10px' : '15px';
    heading.style.color = COMPLETED_COLOUR;
    heading.style.fontSize = mobile ? '1.1em' : '1.3em';
    return heading;
  }
  function createStats(data, mobile) {
    var stats = document.createElement('div');
    var completed = document.createElement('div');
    completed.style.fontSize = mobile ? '1em' : '1.2em';
    completed.style.marginBottom = '8px';
    var completedStrong = document.createElement('strong');
    completedStrong.textContent = "".concat(data.completedCount, " of 7");
    completed.appendChild(completedStrong);
    completed.appendChild(document.createTextNode(' days completed'));
    stats.appendChild(completed);
    var finishes = document.createElement('div');
    finishes.style.fontSize = mobile ? '0.9em' : '1em';
    finishes.textContent = "After ".concat(data.totalFinishes, " finishes");
    stats.appendChild(finishes);
    if (data.dateOfCompletion) {
      var completedOn = document.createElement('div');
      completedOn.style.fontSize = mobile ? '0.9em' : '1em';
      completedOn.style.marginTop = '8px';
      completedOn.textContent = "\uD83D\uDCC5 Daily completed on ".concat(data.dateOfCompletion, " (").concat(data.completionEvent, ")");
      stats.appendChild(completedOn);
    }
    return stats;
  }
  function createHint(mobile) {
    var hint = document.createElement('p');
    hint.textContent = HINT;
    hint.style.fontSize = mobile ? '0.85em' : '0.9em';
    hint.style.color = '#cccccc';
    hint.style.margin = '12px 0 0';
    hint.style.lineHeight = '1.4';
    return hint;
  }
  function createWeekStrip(data, mobile) {
    var strip = document.createElement('div');
    strip.style.display = 'grid';
    strip.style.gridTemplateColumns = mobile ? '1fr' : 'repeat(7, 1fr)';
    strip.style.gap = mobile ? '8px' : '10px';
    strip.style.marginTop = mobile ? '10px' : '20px';
    WEEKDAYS.forEach(function (weekday) {
      strip.appendChild(createDayCell(weekday, data, mobile));
    });
    return strip;
  }
  function createDayCell(weekday, data, mobile) {
    var day = data.days[weekday];
    var completed = Boolean(day.first);
    var cell = document.createElement(completed ? 'button' : 'div');
    cell.style.border = '1px solid #666';
    cell.style.borderRadius = '4px';
    cell.style.backgroundColor = completed ? COMPLETED_COLOUR : MISSING_COLOUR;
    cell.style.color = '#fff';
    cell.style.padding = mobile ? '8px' : '10px';
    cell.style.textAlign = 'left';
    cell.style.minHeight = mobile ? 'auto' : '110px';
    cell.style.font = 'inherit';
    var name = document.createElement('div');
    name.textContent = weekday;
    name.style.fontWeight = 'bold';
    name.style.marginBottom = '6px';
    cell.appendChild(name);
    if (!completed) {
      var needed = document.createElement('div');
      needed.textContent = 'Needed';
      cell.appendChild(needed);
      return cell;
    }
    var eventName = document.createElement('div');
    eventName.textContent = day.first.eventName;
    eventName.style.fontSize = mobile ? '0.9em' : '0.8em';
    cell.appendChild(eventName);
    var date = document.createElement('div');
    date.textContent = day.first.date;
    date.style.fontSize = mobile ? '0.85em' : '0.75em';
    cell.appendChild(date);
    cell.type = 'button';
    cell.style.cursor = 'pointer';
    cell.setAttribute('aria-label', "".concat(weekday, ", first finish ").concat(day.first.eventName, " on ").concat(day.first.date));
    cell.addEventListener('click', function () {
      openDayPopup(weekday, day.finishes, data.fullWeeks, cell);
    });
    return cell;
  }
  function openDayPopup(weekday, finishes, fullWeeks, trigger) {
    closeDayPopup();
    var overlay = document.createElement('div');
    overlay.id = 'daily-challenge-overlay';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    overlay.style.zIndex = '999';
    var popup = document.createElement('div');
    popup.id = 'daily-challenge-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    popup.setAttribute('aria-labelledby', 'daily-challenge-popup-title');
    popup.style.position = 'fixed';
    popup.style.top = '50%';
    popup.style.left = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.backgroundColor = PANEL_COLOUR;
    popup.style.color = '#fff';
    popup.style.padding = '20px';
    popup.style.borderRadius = '8px';
    popup.style.zIndex = '1000';
    popup.style.maxWidth = '90%';
    popup.style.maxHeight = '80%';
    popup.style.overflowY = 'auto';
    popup.style.minWidth = '240px';
    var title = document.createElement('h4');
    title.id = 'daily-challenge-popup-title';
    title.textContent = weekday;
    title.style.margin = '0 0 10px';
    title.style.color = COMPLETED_COLOUR;
    popup.appendChild(title);
    var popupFinishes = popupFinishesForDay(finishes, fullWeeks);
    popupFinishes.shown.forEach(function (finish) {
      popup.appendChild(createPopupFinish(finish));
    });
    if (popupFinishes.remaining > 0) {
      var more = document.createElement('p');
      more.textContent = "and ".concat(popupFinishes.remaining, " more");
      more.style.margin = '10px 0 0';
      popup.appendChild(more);
    }
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Close';
    closeBtn.style.marginTop = '15px';
    closeBtn.style.padding = '6px 12px';
    closeBtn.style.backgroundColor = COMPLETED_COLOUR;
    closeBtn.style.color = PANEL_COLOUR;
    closeBtn.style.border = 'none';
    closeBtn.style.borderRadius = '4px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontWeight = 'bold';
    popup.appendChild(closeBtn);
    function close() {
      closeDayPopup();
      trigger.focus();
    }
    overlay.addEventListener('click', close);
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
    popup.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
    document.body.appendChild(overlay);
    document.body.appendChild(popup);
    closeBtn.focus();
  }
  function createPopupFinish(finish) {
    var entry = document.createElement('div');
    entry.style.marginBottom = '10px';
    var eventName = document.createElement('strong');
    eventName.textContent = finish.eventName;
    var date = document.createElement('div');
    date.textContent = finish.date;
    date.style.fontSize = '0.9em';
    entry.appendChild(eventName);
    entry.appendChild(date);
    return entry;
  }
  function closeDayPopup() {
    var _document$getElementB, _document$getElementB2;
    (_document$getElementB = document.getElementById('daily-challenge-overlay')) === null || _document$getElementB === void 0 || _document$getElementB.remove();
    (_document$getElementB2 = document.getElementById('daily-challenge-popup')) === null || _document$getElementB2 === void 0 || _document$getElementB2.remove();
  }
  function addDownloadButton(container, mobile) {
    var btnContainer = document.createElement('div');
    btnContainer.style.marginTop = mobile ? '10px' : '15px';
    btnContainer.id = 'daily-download-btn-container';
    var downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.textContent = 'Save as Image';
    downloadBtn.style.padding = mobile ? '6px 12px' : '8px 15px';
    downloadBtn.style.backgroundColor = COMPLETED_COLOUR;
    downloadBtn.style.color = PANEL_COLOUR;
    downloadBtn.style.border = 'none';
    downloadBtn.style.borderRadius = '4px';
    downloadBtn.style.cursor = 'pointer';
    downloadBtn.style.fontWeight = 'bold';
    downloadBtn.style.fontSize = mobile ? '0.9em' : '1em';
    downloadBtn.addEventListener('click', function () {
      downloadBtn.style.display = 'none';
      html2canvas(container, {
        backgroundColor: PANEL_COLOUR,
        scale: 2,
        logging: false,
        allowTaint: true,
        useCORS: true
      }).then(function (canvas) {
        downloadBtn.style.display = 'block';
        var link = document.createElement('a');
        var timestamp = new Date().toISOString().split('T')[0];
        var parkrunnerId = window.location.pathname.split('/')[2] || 'parkrunner';
        link.download = "daily-challenge-".concat(parkrunnerId, "-").concat(timestamp, ".png");
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    });
    btnContainer.appendChild(downloadBtn);
    container.appendChild(btnContainer);
  }
  function insertAfterTitle(element) {
    var pageTitle = document.querySelector('h2');
    if (pageTitle && pageTitle.parentNode) {
      if (pageTitle.nextSibling) {
        pageTitle.parentNode.insertBefore(element, pageTitle.nextSibling);
      } else {
        pageTitle.parentNode.appendChild(element);
      }
    }
  }
  function initDailyChallenge() {
    var resultsTable = findResultsTable();
    if (!resultsTable) return;
    ensureWeekdayStyles();
    var data = calculateDailyChallenge(extractFinishes(resultsTable));
    insertAfterTitle(createDailyContainer(data));
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calculateDailyChallenge: calculateDailyChallenge,
      extractFinishes: extractFinishes,
      findResultsTable: findResultsTable,
      initDailyChallenge: initDailyChallenge,
      parseDateDdMmYyyy: parseDateDdMmYyyy,
      popupFinishesForDay: popupFinishesForDay,
      weekdayNameFromDate: weekdayNameFromDate
    };
  } else {
    initDailyChallenge();
  }
})();