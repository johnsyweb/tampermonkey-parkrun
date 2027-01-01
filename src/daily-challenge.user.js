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
// @screenshot-url       https://www.parkrun.com.au/parkrunner/469249/all/
// @screenshot-selector  .parkrun-daily-container
// @screenshot-timeout   8000
// @screenshot-viewport  1200x800
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/daily-challenge.user.js
// @version      0.1.0
// ==/UserScript==

(function () {
  'use strict';

  const { attachPanel, findInsertionPoint } = require('../lib/panel-host');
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
  const HINT =
    'Monday to Friday usually come from Christmas Day, New Year’s Day, and national special days. Sunday can come from junior parkrun or a Sunday 5k. Junior parkrun finishes are for eligible 4–14 year olds only.';
  const COMPLETED_COLOUR = '#FFA300';
  const MISSING_COLOUR = '#008080';
  const PANEL_COLOUR = '#2b223d';

  function parseDateDdMmYyyy(dateStr) {
    const [day, month, year] = dateStr.split('/').map((value) => parseInt(value, 10));
    return new Date(year, month - 1, day);
  }

  function slashDateParts(dateStr) {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(dateStr);
    if (!match) return null;
    return {
      first: parseInt(match[1], 10),
      second: parseInt(match[2], 10),
      year: parseInt(match[3], 10),
    };
  }

  function fullYear(year) {
    if (year >= 100) return year;
    return year + (year < 50 ? 2000 : 1900);
  }

  function inferDateOrder(dates) {
    for (const date of dates) {
      const parts = slashDateParts(date);
      if (!parts) continue;
      if (parts.first > 12) return 'dmy';
      if (parts.second > 12) return 'mdy';
    }
    return 'dmy';
  }

  function parseSlashDate(dateStr, order) {
    const parts = slashDateParts(dateStr);
    if (!parts) return null;
    const day = order === 'mdy' ? parts.second : parts.first;
    const month = order === 'mdy' ? parts.first : parts.second;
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
    const tables = document.querySelectorAll('#results');
    return tables[tables.length - 1];
  }

  function ensureWeekdayStyles() {
    if (document.getElementById('daily-challenge-weekday-style')) return;
    const style = document.createElement('style');
    style.id = 'daily-challenge-weekday-style';
    style.textContent =
      '.daily-challenge-weekday::after{content:" (" attr(data-daily-weekday) ")";white-space:nowrap;}';
    document.head.appendChild(style);
  }

  function readFinishDate(dateCell) {
    return (dateCell.querySelector('.format-date') || dateCell).textContent.trim();
  }

  function annotateDateCell(dateCell, date, parsedDate) {
    const weekday = weekdayNameFromParsedDate(parsedDate);
    const target = dateCell.querySelector('a') || dateCell;
    target.classList.add('daily-challenge-weekday');
    target.dataset.dailyWeekday = weekday;
    target.setAttribute('aria-label', `${date}, ${weekday}`);
  }

  function finishFromRow(row, order) {
    const cells = row.querySelectorAll('td');
    if (cells.length < 2) return null;

    const eventName = cells[0].textContent.trim();
    const date = readFinishDate(cells[1]);
    const parsedDate = parseSlashDate(date, order);
    if (!eventName || !parsedDate) return null;

    annotateDateCell(cells[1], date, parsedDate);
    const eventUrl = cells[0].querySelector('a')?.href || '';
    const eventNumber = cells[2]?.textContent.trim() || '';
    return {
      eventName,
      date,
      eventNumber,
      junior: isJuniorFinish(eventName, eventUrl),
    };
  }

  function extractFinishes(table) {
    const rows = Array.from(table.querySelectorAll('tr'));
    const order = inferDateOrder(
      rows.map((row) => {
        const cells = row.querySelectorAll('td');
        return cells.length >= 2 ? readFinishDate(cells[1]) : '';
      })
    );
    return rows
      .map((row) => finishFromRow(row, order))
      .filter(Boolean)
      .sort((left, right) => parseSlashDate(left.date, order) - parseSlashDate(right.date, order));
  }

  function emptyDays() {
    return WEEKDAYS.reduce((days, weekday) => {
      days[weekday] = { first: null, finishes: [] };
      return days;
    }, {});
  }

  function completionEventLabel(finish) {
    return finish.eventNumber ? `${finish.eventName} # ${finish.eventNumber}` : finish.eventName;
  }

  function calculateDailyChallenge(finishes) {
    const days = emptyDays();
    let completionFinish = null;

    const order = inferDateOrder(finishes.map((finish) => finish.date));
    finishes.forEach((finish) => {
      const weekday = weekdayNameFromParsedDate(parseSlashDate(finish.date, order));
      days[weekday].finishes.push(finish);
      if (!days[weekday].first) {
        days[weekday].first = finish;
      }
      if (!completionFinish && WEEKDAYS.every((day) => days[day].first)) {
        completionFinish = finish;
      }
    });

    const completedCount = WEEKDAYS.filter((day) => days[day].first).length;
    const fullWeeks = Math.min(...WEEKDAYS.map((day) => days[day].finishes.length));

    return {
      days,
      completedCount,
      fullWeeks,
      dateOfCompletion: completionFinish ? completionFinish.date : null,
      completionEvent: completionFinish ? completionEventLabel(completionFinish) : null,
      totalFinishes: finishes.length,
    };
  }

  function popupFinishesForDay(finishes, fullWeeks) {
    const limit = Math.max(fullWeeks, 1);
    return {
      shown: finishes.slice(0, limit),
      remaining: Math.max(0, finishes.length - limit),
    };
  }

  function isMobileViewport() {
    return window.innerWidth < 768;
  }

  function createDailyContainer(data) {
    const mobile = isMobileViewport();
    const container = document.createElement('div');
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
    const heading = document.createElement('h3');
    heading.textContent = 'Daily Challenge';
    heading.style.marginBottom = mobile ? '10px' : '15px';
    heading.style.color = COMPLETED_COLOUR;
    heading.style.fontSize = mobile ? '1.1em' : '1.3em';
    return heading;
  }

  function createStats(data, mobile) {
    const stats = document.createElement('div');
    const completed = document.createElement('div');
    completed.style.fontSize = mobile ? '1em' : '1.2em';
    completed.style.marginBottom = '8px';
    const completedStrong = document.createElement('strong');
    completedStrong.textContent = `${data.completedCount} of 7`;
    completed.appendChild(completedStrong);
    completed.appendChild(document.createTextNode(' days completed'));
    stats.appendChild(completed);

    const finishes = document.createElement('div');
    finishes.style.fontSize = mobile ? '0.9em' : '1em';
    finishes.textContent = `After ${data.totalFinishes} finishes`;
    stats.appendChild(finishes);

    if (data.dateOfCompletion) {
      const completedOn = document.createElement('div');
      completedOn.style.fontSize = mobile ? '0.9em' : '1em';
      completedOn.style.marginTop = '8px';
      completedOn.textContent = `📅 Daily completed on ${data.dateOfCompletion} (${data.completionEvent})`;
      stats.appendChild(completedOn);
    }

    return stats;
  }

  function createHint(mobile) {
    const hint = document.createElement('p');
    hint.textContent = HINT;
    hint.style.fontSize = mobile ? '0.85em' : '0.9em';
    hint.style.color = '#cccccc';
    hint.style.margin = '12px 0 0';
    hint.style.lineHeight = '1.4';
    return hint;
  }

  function createWeekStrip(data, mobile) {
    const strip = document.createElement('div');
    strip.style.display = 'grid';
    strip.style.gridTemplateColumns = mobile ? '1fr' : 'repeat(7, 1fr)';
    strip.style.gap = mobile ? '8px' : '10px';
    strip.style.marginTop = mobile ? '10px' : '20px';

    WEEKDAYS.forEach((weekday) => {
      strip.appendChild(createDayCell(weekday, data, mobile));
    });
    return strip;
  }

  function createDayCell(weekday, data, mobile) {
    const day = data.days[weekday];
    const completed = Boolean(day.first);
    const cell = document.createElement(completed ? 'button' : 'div');
    cell.style.border = '1px solid #666';
    cell.style.borderRadius = '4px';
    cell.style.backgroundColor = completed ? COMPLETED_COLOUR : MISSING_COLOUR;
    cell.style.color = '#fff';
    cell.style.padding = mobile ? '8px' : '10px';
    cell.style.textAlign = 'left';
    cell.style.minHeight = mobile ? 'auto' : '110px';
    cell.style.font = 'inherit';

    const name = document.createElement('div');
    name.textContent = weekday;
    name.style.fontWeight = 'bold';
    name.style.marginBottom = '6px';
    cell.appendChild(name);

    if (!completed) {
      const needed = document.createElement('div');
      needed.textContent = 'Needed';
      cell.appendChild(needed);
      return cell;
    }

    const eventName = document.createElement('div');
    eventName.textContent = day.first.eventName;
    eventName.style.fontSize = mobile ? '0.9em' : '0.8em';
    cell.appendChild(eventName);

    const date = document.createElement('div');
    date.textContent = day.first.date;
    date.style.fontSize = mobile ? '0.85em' : '0.75em';
    cell.appendChild(date);

    cell.type = 'button';
    cell.style.cursor = 'pointer';
    cell.setAttribute(
      'aria-label',
      `${weekday}, first finish ${day.first.eventName} on ${day.first.date}`
    );
    cell.addEventListener('click', () => {
      openDayPopup(weekday, day.finishes, data.fullWeeks, cell);
    });
    return cell;
  }

  function openDayPopup(weekday, finishes, fullWeeks, trigger) {
    closeDayPopup();

    const overlay = document.createElement('div');
    overlay.id = 'daily-challenge-overlay';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    overlay.style.zIndex = '999';

    const popup = document.createElement('div');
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

    const title = document.createElement('h4');
    title.id = 'daily-challenge-popup-title';
    title.textContent = weekday;
    title.style.margin = '0 0 10px';
    title.style.color = COMPLETED_COLOUR;
    popup.appendChild(title);

    const popupFinishes = popupFinishesForDay(finishes, fullWeeks);
    popupFinishes.shown.forEach((finish) => {
      popup.appendChild(createPopupFinish(finish));
    });

    if (popupFinishes.remaining > 0) {
      const more = document.createElement('p');
      more.textContent = `and ${popupFinishes.remaining} more`;
      more.style.margin = '10px 0 0';
      popup.appendChild(more);
    }

    const closeBtn = document.createElement('button');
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
    overlay.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
    popup.addEventListener('keydown', (event) => {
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
    const entry = document.createElement('div');
    entry.style.marginBottom = '10px';
    const eventName = document.createElement('strong');
    eventName.textContent = finish.eventName;
    const date = document.createElement('div');
    date.textContent = finish.date;
    date.style.fontSize = '0.9em';
    entry.appendChild(eventName);
    entry.appendChild(date);
    return entry;
  }

  function closeDayPopup() {
    document.getElementById('daily-challenge-overlay')?.remove();
    document.getElementById('daily-challenge-popup')?.remove();
  }

  function addDownloadButton(container, mobile) {
    const btnContainer = document.createElement('div');
    btnContainer.style.marginTop = mobile ? '10px' : '15px';
    btnContainer.id = 'daily-download-btn-container';

    const downloadBtn = document.createElement('button');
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
        useCORS: true,
      }).then((canvas) => {
        downloadBtn.style.display = 'block';
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().split('T')[0];
        const parkrunnerId = window.location.pathname.split('/')[2] || 'parkrunner';
        link.download = `daily-challenge-${parkrunnerId}-${timestamp}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    });

    btnContainer.appendChild(downloadBtn);
    container.appendChild(btnContainer);
  }

  function initDailyChallenge() {
    const resultsTable = findResultsTable();
    if (!resultsTable) return;

    ensureWeekdayStyles();
    const data = calculateDailyChallenge(extractFinishes(resultsTable));
    attachPanel(createDailyContainer(data), {
      id: 'daily-challenge-display',
      label: 'Daily',
      insertionPoint: findInsertionPoint(),
      storageKey: 'parkrun-all-results-selected-panel',
    });
  }

  if (
    typeof module !== 'undefined' &&
    module.exports &&
    typeof globalThis !== 'undefined' &&
    globalThis.process &&
    globalThis.process.versions &&
    globalThis.process.versions.node
  ) {
    module.exports = {
      calculateDailyChallenge,
      extractFinishes,
      findResultsTable,
      initDailyChallenge,
      parseDateDdMmYyyy,
      popupFinishesForDay,
      weekdayNameFromDate,
    };
  } else {
    initDailyChallenge();
  }
})();
