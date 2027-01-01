const {
  attachPanel,
  findEventHistoryInsertionPoint,
  findInsertionPoint,
  findResultsInsertionPoint,
  isEventHistoryPath,
  isSingleEventResultsPath,
} = require('../lib/panel-host');

const STORAGE_KEY = 'parkrun-all-results-selected-panel';

function page() {
  document.body.innerHTML = '<h2>Nikki HAMBLIN (A469249)</h2><table id="results"></table>';
  localStorage.clear();
  return document.querySelector('h2');
}

function panel(id, label, maxWidth) {
  const element = document.createElement('div');
  element.id = id;
  element.style.maxWidth = maxWidth;
  element.innerHTML = `<button type="button">${label} save</button>`;
  return element;
}

function attach(element, label, insertionPoint = document.querySelector('h2')) {
  attachPanel(element, {
    id: element.id,
    label,
    insertionPoint,
    storageKey: STORAGE_KEY,
  });
}

function tabs() {
  return [...document.querySelectorAll('[role="tab"]')];
}

function visiblePanelIds() {
  return [...document.querySelectorAll('[data-parkrun-panel]')]
    .filter((element) => !element.hidden)
    .map((element) => element.id);
}

describe('panel host', () => {
  beforeEach(() => {
    page();
  });

  test('a lone panel is shown without a tab strip', () => {
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');

    expect(document.querySelector('[role="tablist"]')).toBeNull();
    expect(visiblePanelIds()).toEqual(['alphabet-challenge']);
    expect(document.querySelector('h2').nextElementSibling.id).toBe('parkrun-panel-host');
  });

  test('tabs are sorted alphabetically and only the selected panel is shown', () => {
    attach(panel('compass-challenge', 'Compass', '800px'), 'Compass');
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');
    attach(panel('p-index-display', 'p-index', '800px'), 'p-index');
    attach(panel('positionBingoContainer', 'Position', '1200px'), 'Position');

    expect(tabs().map((tab) => tab.textContent)).toEqual([
      'Alphabet',
      'Compass',
      'p-index',
      'Position',
    ]);
    expect(visiblePanelIds()).toEqual(['alphabet-challenge']);
    expect(document.getElementById('compass-challenge').hidden).toBe(true);
    expect(document.getElementById('compass-challenge').getAttribute('aria-hidden')).toBe('true');
  });

  test('the last selected panel is restored from storage', () => {
    localStorage.setItem(STORAGE_KEY, 'compass-challenge');
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');
    attach(panel('compass-challenge', 'Compass', '800px'), 'Compass');

    expect(visiblePanelIds()).toEqual(['compass-challenge']);
    expect(tabs().find((tab) => tab.getAttribute('aria-selected') === 'true').textContent).toBe(
      'Compass'
    );
  });

  test('a missing stored panel falls back to the first alphabetical tab', () => {
    localStorage.setItem(STORAGE_KEY, 'missing-panel');
    attach(panel('daily-challenge-display', 'Daily', '800px'), 'Daily');
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');

    expect(visiblePanelIds()).toEqual(['alphabet-challenge']);
  });

  test('arrow keys wrap and Home and End jump between tabs', () => {
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');
    attach(panel('compass-challenge', 'Compass', '800px'), 'Compass');
    attach(panel('daily-challenge-display', 'Daily', '800px'), 'Daily');

    const [alphabet, compass, daily] = tabs();
    alphabet.focus();

    alphabet.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(compass);
    expect(visiblePanelIds()).toEqual(['compass-challenge']);

    daily.focus();
    daily.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement.textContent).toBe('Alphabet');

    tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(document.activeElement.textContent).toBe('Daily');

    tabs()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement.textContent).toBe('Alphabet');

    tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement.textContent).toBe('Daily');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('daily-challenge-display');
  });

  test('the host uses the widest inserted panel', () => {
    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');
    attach(panel('positionBingoContainer', 'Position', '1200px'), 'Position');

    expect(document.getElementById('parkrun-panel-host').style.maxWidth).toBe('1200px');
  });

  test('the insertion point is the page totals heading after the athlete name', () => {
    document.body.innerHTML = `
      <div id="content">
        <h2>Nikki HAMBLIN (A469249)</h2>
        <a href="/volunteer-10-club">Member of the Volunteer 10 Club</a>
        <h3>139 parkruns total</h3>
        <p>View summary stats for this parkrunner</p>
      </div>`;

    expect(findInsertionPoint().textContent).toBe('139 parkruns total');
  });

  test('the insertion point falls back to the athlete name when the totals heading is missing', () => {
    document.body.innerHTML = '<h2>Nikki HAMBLIN (A469249)</h2><table id="results"></table>';

    expect(findInsertionPoint().tagName).toBe('H2');
  });

  test('a panel attached at the totals heading sits below that heading', () => {
    document.body.innerHTML = `
      <div id="content">
        <h2>Nikki HAMBLIN (A469249)</h2>
        <h3>139 parkruns total</h3>
        <p>View summary stats for this parkrunner</p>
      </div>`;
    localStorage.clear();

    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet', findInsertionPoint());

    expect(document.querySelector('h3').nextElementSibling.id).toBe('parkrun-panel-host');
    expect(document.querySelector('h2').nextElementSibling.tagName).toBe('H3');
  });

  test('the results insertion point is the finishers and volunteers cards', () => {
    document.body.innerHTML = `
      <div class="Results-header">
        <h1>Coburg parkrun</h1>
        <h3>01/01/2027 | #553</h3>
        <div class="statistics-card-grid">322 finishers 17 volunteers</div>
      </div>`;

    expect(findResultsInsertionPoint().className).toBe('statistics-card-grid');
  });

  test('the results insertion point falls back to the date heading, then the event name', () => {
    document.body.innerHTML = `
      <div class="Results-header">
        <h1>Coburg parkrun</h1>
        <h3>01/01/2027 | #553</h3>
      </div>`;
    expect(findResultsInsertionPoint().tagName).toBe('H3');

    document.body.innerHTML = '<h1>Coburg parkrun</h1>';
    expect(findResultsInsertionPoint().tagName).toBe('H1');
  });

  test('the event-history insertion point is the event-history heading', () => {
    document.body.innerHTML = `
      <div class="Results-header">
        <h1>Coburg parkrun Event History</h1>
      </div>
      <h3>What are these tables?</h3>`;

    expect(findEventHistoryInsertionPoint().textContent).toBe('Coburg parkrun Event History');
  });

  test('the event-history insertion point falls back to the first heading', () => {
    document.body.innerHTML = '<h3>What are these tables?</h3>';

    expect(findEventHistoryInsertionPoint().tagName).toBe('H3');
  });

  test('single-event results paths include dated and event-number URLs', () => {
    expect(isSingleEventResultsPath('/coburg/results/2027-01-01/')).toBe(true);
    expect(isSingleEventResultsPath('/coburg/results/553/')).toBe(true);
    expect(isSingleEventResultsPath('/coburg/results/eventhistory/')).toBe(false);
    expect(isSingleEventResultsPath('/coburg/results/latestresults/')).toBe(false);
  });

  test('event-history paths are recognised', () => {
    expect(isEventHistoryPath('/coburg/results/eventhistory/')).toBe(true);
    expect(isEventHistoryPath('/coburg/results/2027-01-01/')).toBe(false);
  });

  test('showing a chart panel resizes and redraws its Chart.js instance', () => {
    const resize = jest.fn();
    const update = jest.fn();
    window.Chart = {
      getChart: jest.fn(() => ({ resize, update })),
    };

    const chartPanel = panel('p-index-progression-display', 'p-index progression', '800px');
    chartPanel.appendChild(document.createElement('canvas'));

    attach(panel('alphabet-challenge', 'Alphabet', '800px'), 'Alphabet');
    attach(chartPanel, 'p-index progression');

    tabs()
      .find((tab) => tab.textContent === 'p-index progression')
      .click();

    expect(window.Chart.getChart).toHaveBeenCalled();
    expect(resize).toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith('none');
  });
});
