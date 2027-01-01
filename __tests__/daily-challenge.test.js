const {
  calculateDailyChallenge,
  extractFinishes,
  findResultsTable,
  parseDateDdMmYyyy,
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
        junior: false,
      },
      {
        eventName: 'Westerfolds juniors',
        date: '20/12/2026',
        junior: true,
      },
      {
        eventName: 'Coburg',
        date: '25/12/2026',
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
      { eventName: 'North Wollongong', date: '01/01/2027', junior: false },
    ]);

    expect(data.completedCount).toBe(7);
    expect(data.dateOfCompletion).toBe('01/01/2027');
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
});
