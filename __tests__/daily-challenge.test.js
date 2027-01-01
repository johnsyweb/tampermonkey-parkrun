const {
  calculateDailyChallenge,
  extractFinishes,
  findResultsTable,
  initDailyChallenge,
  parseDateDdMmYyyy,
  popupFinishesForDay,
  weekdayNameFromDate,
} = require('../src/daily-challenge.user');

function resultsTable(rows) {
  const body = rows
    .map(
      ([eventName, date, href]) =>
        `<tr><td>${href ? `<a href="${href}">${eventName}</a>` : eventName}</td><td>${date}</td><td>1</td><td>1</td><td>25:00</td></tr>`
    )
    .join('');
  document.body.innerHTML = `
    <table id="results"><tbody><tr><td>summary</td></tr></tbody></table>
    <table id="results">
      <tbody>
        ${body}
      </tbody>
    </table>
  `;
  return findResultsTable();
}

describe('daily challenge', () => {
  test('parseDateDdMmYyyy reads day-first dates', () => {
    expect(parseDateDdMmYyyy('01/01/2027')).toEqual(new Date(2027, 0, 1));
  });

  test('weekdayNameFromDate uses the local calendar day', () => {
    expect(weekdayNameFromDate('01/01/2027')).toBe('Friday');
    expect(weekdayNameFromDate('25/12/2022')).toBe('Sunday');
    expect(weekdayNameFromDate('13/07/2013')).toBe('Saturday');
  });

  test('findResultsTable returns the last results table', () => {
    const table = resultsTable([['North Wollongong', '01/01/2027']]);
    expect(table.querySelector('td').textContent).toBe('North Wollongong');
  });

  test('extractFinishes keeps day-first dates when the browser locale is US', () => {
    expect(navigator.language).toBe('en-US');
    const table = resultsTable([
      ['Anacostia', '02/09/2018'],
      ['Anacostia', '13/07/2019'],
    ]);

    expect(extractFinishes(table).map((finish) => finish.date)).toEqual([
      '02/09/2018',
      '13/07/2019',
    ]);
    expect(calculateDailyChallenge(extractFinishes(table)).days.Sunday.first.date).toBe(
      '02/09/2018'
    );
  });

  test('extractFinishes reads US month-first dates', () => {
    const table = resultsTable([
      ['Anacostia', '09/02/2018'],
      ['Anacostia', '12/26/2026'],
      ['Anacostia', '01/01/27'],
    ]);

    const finishes = extractFinishes(table);
    expect(finishes.map((finish) => finish.date)).toEqual(['09/02/2018', '12/26/2026', '01/01/27']);
    const data = calculateDailyChallenge(finishes);
    expect(data.days.Sunday.first.date).toBe('09/02/2018');
    expect(data.days.Saturday.first.date).toBe('12/26/2026');
    expect(data.days.Friday.first.date).toBe('01/01/27');
  });

  test('extractFinishes keeps 5k and junior rows oldest-first', () => {
    const table = resultsTable([
      ['Coburg', '25/12/2026', 'https://www.parkrun.com.au/coburg/results/551/'],
      [
        'Westerfolds juniors',
        '20/12/2026',
        'https://www.parkrun.com.au/westerfolds-juniors/results/372/',
      ],
      ['Sandon Point', '13/07/2013', 'https://www.parkrun.com.au/sandonpoint/results/7/'],
    ]);

    expect(extractFinishes(table)).toEqual([
      {
        eventName: 'Sandon Point',
        date: '13/07/2013',
        eventNumber: '1',
        junior: false,
      },
      {
        eventName: 'Westerfolds juniors',
        date: '20/12/2026',
        eventNumber: '1',
        junior: true,
      },
      {
        eventName: 'Coburg',
        date: '25/12/2026',
        eventNumber: '1',
        junior: false,
      },
    ]);
  });

  test('calculateDailyChallenge keeps the first finish for each weekday', () => {
    const data = calculateDailyChallenge([
      { eventName: 'Sandon Point', date: '13/07/2013', junior: false },
      { eventName: 'North Wollongong', date: '25/12/2017', junior: false },
      { eventName: 'Sandon Point', date: '01/01/2024', junior: false },
      { eventName: 'North Wollongong', date: '01/01/2027', junior: false },
    ]);

    expect(data.days.Saturday.first).toEqual({
      eventName: 'Sandon Point',
      date: '13/07/2013',
      junior: false,
    });
    expect(data.completionEvent).toBeNull();
    expect(data.days.Monday.first.date).toBe('25/12/2017');
    expect(data.days.Monday.finishes).toHaveLength(2);
    expect(data.days.Friday.first.date).toBe('01/01/2027');
    expect(data.completedCount).toBe(3);
    expect(data.fullWeeks).toBe(0);
    expect(data.dateOfCompletion).toBeNull();
    expect(data.totalFinishes).toBe(4);
  });

  test('calculateDailyChallenge records completion when the last weekday is filled', () => {
    const data = calculateDailyChallenge([
      { eventName: 'Sandon Point', date: '13/07/2013', junior: false },
      { eventName: 'North Wollongong', date: '25/12/2017', junior: false },
      { eventName: 'North Wollongong', date: '25/12/2018', junior: false },
      { eventName: 'Sandon Point', date: '25/12/2019', junior: false },
      { eventName: 'Sandon Point', date: '25/12/2022', junior: false },
      { eventName: 'North Wollongong', date: '25/12/2025', junior: false },
      { eventName: 'North Wollongong', date: '01/01/2027', eventNumber: '411', junior: false },
    ]);

    expect(data.completedCount).toBe(7);
    expect(data.dateOfCompletion).toBe('01/01/2027');
    expect(data.completionEvent).toBe('North Wollongong # 411');
    expect(data.fullWeeks).toBe(1);
    expect(data.days.Sunday.first.eventName).toBe('Sandon Point');
  });

  test('junior Sunday finishes can complete Daily', () => {
    const data = calculateDailyChallenge([
      { eventName: 'Coburg', date: '15/12/2018', junior: false },
      { eventName: 'Westerfolds juniors', date: '02/09/2018', junior: true },
      { eventName: 'Coburg', date: '25/12/2018', junior: false },
      { eventName: 'Montsouris', date: '01/01/2020', junior: false },
      { eventName: 'Coburg', date: '25/12/2023', junior: false },
      { eventName: 'Coburg', date: '25/12/2025', junior: false },
      { eventName: 'Coburg', date: '25/12/2026', junior: false },
    ]);

    expect(data.days.Sunday.first).toEqual({
      eventName: 'Westerfolds juniors',
      date: '02/09/2018',
      junior: true,
    });
    expect(data.completedCount).toBe(7);
    expect(data.dateOfCompletion).toBe('25/12/2026');
    expect(data.totalFinishes).toBe(7);
  });

  test('popupFinishesForDay shows the first finish while Daily is incomplete', () => {
    const finishes = [
      { eventName: 'Sandon Point', date: '13/07/2013' },
      { eventName: 'Sandon Point', date: '20/07/2013' },
    ];

    expect(popupFinishesForDay(finishes, 0)).toEqual({
      shown: [{ eventName: 'Sandon Point', date: '13/07/2013' }],
      remaining: 1,
    });
  });

  test('popupFinishesForDay shows the first full-week finishes and the remainder', () => {
    const finishes = [
      { eventName: 'Westerfolds juniors', date: '02/09/2018' },
      { eventName: 'Westerfolds juniors', date: '09/09/2018' },
      { eventName: 'Westerfolds juniors', date: '23/09/2018' },
    ];

    expect(popupFinishesForDay(finishes, 1)).toEqual({
      shown: [{ eventName: 'Westerfolds juniors', date: '02/09/2018' }],
      remaining: 2,
    });
  });

  test('initDailyChallenge renders progress, missing days, and a keyboard popup', () => {
    document.body.innerHTML = `
      <h2>Nikki MCCARTHY HICKS (A469249)</h2>
      <table id="results"><tbody><tr><td>summary</td></tr></tbody></table>
      <table id="results">
        <tbody>
          <tr><td>North Wollongong</td><td>01/01/2027</td><td>411</td></tr>
          <tr><td>Sandon Point</td><td>25/12/2022</td></tr>
          <tr><td>North Wollongong</td><td>25/12/2025</td></tr>
          <tr><td>Sandon Point</td><td>25/12/2019</td></tr>
          <tr><td>North Wollongong</td><td>25/12/2018</td></tr>
          <tr><td>North Wollongong</td><td>25/12/2017</td></tr>
          <tr><td>Sandon Point</td><td>13/07/2013</td></tr>
          <tr><td>Sandon Point</td><td>01/01/2024</td></tr>
        </tbody>
      </table>
    `;

    initDailyChallenge();

    const panel = document.querySelector('.parkrun-daily-container');
    expect(panel).not.toBeNull();
    expect(panel.textContent).toContain('7 of 7');
    expect(panel.textContent).toContain('After 8 finishes');
    expect(panel.textContent).toContain(
      '📅 Daily completed on 01/01/2027 (North Wollongong # 411)'
    );
    expect(panel.textContent).toContain('eligible 4–14 year olds only');

    const monday = panel.querySelector('button[aria-label^="Monday"]');
    monday.click();

    const popup = document.getElementById('daily-challenge-popup');
    expect(popup.getAttribute('role')).toBe('dialog');
    expect(popup.textContent).toContain('North Wollongong');
    expect(popup.textContent).toContain('25/12/2017');
    expect(popup.textContent).toContain('and 1 more');

    popup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.getElementById('daily-challenge-popup')).toBeNull();
  });

  test('initDailyChallenge annotates processed result dates with the weekday', () => {
    document.body.innerHTML = `
      <h2>Nikki MCCARTHY HICKS (A469249)</h2>
      <table id="results">
        <tbody>
          <tr>
            <td><a href="https://www.parkrun.com.au/northwollongong/results/">North Wollongong</a></td>
            <td><a href="https://www.parkrun.com.au/northwollongong/results/411/"><span class="format-date">01/01/2027</span></a></td>
          </tr>
          <tr>
            <td>Sandon Point</td>
            <td>13/07/2013</td>
          </tr>
        </tbody>
      </table>
    `;

    initDailyChallenge();

    const table = findResultsTable();
    const fridayLink = table.querySelector('.format-date').parentElement;
    expect(fridayLink.dataset.dailyWeekday).toBe('Friday');
    expect(fridayLink.getAttribute('aria-label')).toBe('01/01/2027, Friday');
    expect(fridayLink.textContent.trim()).toBe('01/01/2027');

    const saturdayCell = table.querySelectorAll('tr')[1].querySelectorAll('td')[1];
    expect(saturdayCell.dataset.dailyWeekday).toBe('Saturday');
    expect(saturdayCell.getAttribute('aria-label')).toBe('13/07/2013, Saturday');
    expect(saturdayCell.textContent.trim()).toBe('13/07/2013');

    initDailyChallenge();
    expect(fridayLink.dataset.dailyWeekday).toBe('Friday');
    expect(fridayLink.getAttribute('aria-label')).toBe('01/01/2027, Friday');
    expect(extractFinishes(table).map((finish) => finish.date)).toEqual([
      '13/07/2013',
      '01/01/2027',
    ]);
  });

  test('initDailyChallenge annotates US month-first result dates with the weekday', () => {
    document.body.innerHTML = `
      <h2>Susanna ASHLEY (A4375470)</h2>
      <table id="results">
        <tbody>
          <tr>
            <td><a href="https://www.parkrun.us/anacostia/results/">Anacostia</a></td>
            <td><a href="https://www.parkrun.us/anacostia/results/372/"><span class="format-date">12/25/2026</span></a></td>
          </tr>
        </tbody>
      </table>
    `;

    initDailyChallenge();

    const fridayLink = findResultsTable().querySelector('.format-date').parentElement;
    expect(fridayLink.dataset.dailyWeekday).toBe('Friday');
    expect(fridayLink.getAttribute('aria-label')).toBe('12/25/2026, Friday');
    expect(fridayLink.textContent.trim()).toBe('12/25/2026');
  });

  test('initDailyChallenge marks missing weekdays as Needed', () => {
    document.body.innerHTML = `
      <h2>Anne JOHNS (A4100252)</h2>
      <table id="results">
        <tbody>
          <tr><td>Bedworth</td><td>23/12/2017</td></tr>
        </tbody>
      </table>
    `;

    initDailyChallenge();

    const panel = document.querySelector('.parkrun-daily-container');
    expect(panel.textContent).toContain('1 of 7');
    expect(panel.textContent).toContain('Needed');
    expect(panel.querySelectorAll('button[aria-label]')).toHaveLength(1);
  });
});
