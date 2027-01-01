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

(function () {
  'use strict';

  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const JS_WEEKDAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  function parseDateDdMmYyyy(dateStr) {
    const [day, month, year] = dateStr.split('/').map((value) => parseInt(value, 10));
    return new Date(year, month - 1, day);
  }

  function weekdayNameFromDate(dateStr) {
    return JS_WEEKDAYS[parseDateDdMmYyyy(dateStr).getDay()];
  }

  function isJuniorFinish(eventName, eventUrl) {
    return /junior/i.test(eventName) || /juniors/i.test(eventUrl || '');
  }

  function findResultsTable() {
    const tables = document.querySelectorAll('#results');
    return tables[tables.length - 1];
  }

  function finishFromRow(row) {
    const cells = row.querySelectorAll('td');
    if (cells.length < 2) return null;

    const eventName = cells[0].textContent.trim();
    const date = cells[1].textContent.trim();
    if (!eventName || !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) return null;

    const eventUrl = cells[0].querySelector('a')?.href || '';
    return {
      eventName,
      date,
      junior: isJuniorFinish(eventName, eventUrl),
    };
  }

  function extractFinishes(table) {
    return Array.from(table.querySelectorAll('tr'))
      .map(finishFromRow)
      .filter(Boolean)
      .sort((left, right) => parseDateDdMmYyyy(left.date) - parseDateDdMmYyyy(right.date));
  }

  function emptyDays() {
    return WEEKDAYS.reduce((days, weekday) => {
      days[weekday] = { first: null, finishes: [] };
      return days;
    }, {});
  }

  function calculateDailyChallenge(finishes) {
    const days = emptyDays();
    let dateOfCompletion = null;

    finishes.forEach((finish) => {
      const weekday = weekdayNameFromDate(finish.date);
      days[weekday].finishes.push(finish);
      if (!days[weekday].first) {
        days[weekday].first = finish;
      }
      if (!dateOfCompletion && WEEKDAYS.every((day) => days[day].first)) {
        dateOfCompletion = finish.date;
      }
    });

    const completedCount = WEEKDAYS.filter((day) => days[day].first).length;
    const fullWeeks = Math.min(...WEEKDAYS.map((day) => days[day].finishes.length));

    return {
      days,
      completedCount,
      fullWeeks,
      dateOfCompletion,
      totalFinishes: finishes.length,
    };
  }

  function initDailyChallenge() {
    const resultsTable = findResultsTable();
    if (!resultsTable) return;

    calculateDailyChallenge(extractFinishes(resultsTable));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calculateDailyChallenge,
      extractFinishes,
      findResultsTable,
      initDailyChallenge,
      parseDateDdMmYyyy,
      weekdayNameFromDate,
    };
  } else {
    initDailyChallenge();
  }
})();
