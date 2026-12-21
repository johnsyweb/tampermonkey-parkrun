const {
  contactSourceColour,
  createContactPanel,
} = require('../src/parkrun-cancellation-impact.user.js');

const styles = {
  backgroundColor: '#000',
  barColor: '#f90',
  alertColor: '#f00',
  lineColor: '#0ff',
  textColor: '#fff',
  subtleTextColor: '#ccc',
  gridColor: '#444',
  successColor: '#0f0',
};

const scraped = {
  eventName: 'exampleville',
  name: 'Exampleville',
  distance: 2.5,
  source: 'scraped',
};
const exampleville = { ...scraped, email: 'exampleville@parkrun.com' };
const guessed = {
  eventName: 'sampletown',
  name: 'Sampletown',
  distance: 7,
  email: 'sampletown@parkrun.com',
  source: 'guessed',
};
const unavailable = {
  eventName: 'testburgh',
  name: 'Testburgh',
  distance: 9,
  email: null,
  source: 'unavailable',
};

const buildPanel = (overrides = {}) => {
  const options = {
    doc: document,
    styles,
    pageUrlFor: (contact) =>
      `https://www.parkrun.com.au/${contact.eventName}/results/eventhistory/`,
    copyText: jest.fn().mockResolvedValue(undefined),
    onStop: jest.fn(),
    onClearCache: jest.fn(),
    ...overrides,
  };
  const panel = createContactPanel(options);
  document.body.appendChild(panel.element);
  return { panel, options };
};

const byLabel = (label) =>
  Array.from(document.querySelectorAll('button, a')).find((el) => el.textContent === label);
const entries = () => Array.from(document.querySelectorAll('li')).map((li) => li.textContent);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('contactSourceColour', () => {
  test('uses a distinct colour for each source', () => {
    const colours = ['scraped', 'guessed', 'unavailable'].map((source) =>
      contactSourceColour(source, styles)
    );

    expect(colours).toEqual([styles.successColor, styles.barColor, styles.alertColor]);
  });
});

describe('createContactPanel', () => {
  test('left-aligns its content whatever the page does', () => {
    const { panel } = buildPanel();

    expect(panel.element.style.textAlign).toBe('left');
  });

  test('shows a heading and the progress while checking', () => {
    const { panel } = buildPanel();

    panel.update(exampleville, 1, 3);

    expect(document.querySelector('h3').textContent).toBe('Neighbouring parkruns to notify');
    expect(document.querySelector('[role="status"]').textContent).toBe(
      'Checked 1/3 neighbours (latest: Exampleville)'
    );
  });

  test('lists each neighbour as it arrives, in the email format', () => {
    const { panel } = buildPanel();

    panel.update(exampleville, 1, 3);
    panel.update(guessed, 2, 3);

    expect(entries()).toEqual([
      '"Exampleville (2.5km)" <exampleville@parkrun.com>',
      '"Sampletown (7.0km)" <sampletown@parkrun.com> (guessed: parkrun blocked its page)',
    ]);
  });

  test('marks each entry with its source so it can be coloured', () => {
    const { panel } = buildPanel();

    [exampleville, guessed, unavailable].forEach((contact, index) =>
      panel.update(contact, index + 1, 3)
    );

    expect(Array.from(document.querySelectorAll('li')).map((li) => li.dataset.source)).toEqual([
      'scraped',
      'guessed',
      'unavailable',
    ]);
  });

  test('explains the colours with a key', () => {
    buildPanel();

    const key = document.querySelector('[role="group"][aria-label="Key"]');

    expect(Array.from(key.querySelectorAll('[data-source]')).map((el) => el.textContent)).toEqual([
      "Read from the event's page",
      "Guessed from the event's web address name (parkrun blocked its page)",
      'No address found',
    ]);
    expect(key.querySelectorAll('[data-source] [aria-hidden="true"]')).toHaveLength(3);
  });

  test('links an unavailable neighbour to its page', () => {
    const { panel } = buildPanel();

    panel.update(unavailable, 1, 1);

    const link = document.querySelector('li a');
    expect(entries()[0]).toBe('"Testburgh (9.0km)" <email unavailable> (check its page)');
    expect(link.getAttribute('href')).toBe(
      'https://www.parkrun.com.au/testburgh/results/eventhistory/'
    );
  });

  test('keeps copying and composing disabled until it has finished', () => {
    const { panel } = buildPanel();

    panel.update(exampleville, 1, 3);

    expect(byLabel('Copy list').disabled).toBe(true);
    expect(byLabel('Copy addresses only').disabled).toBe(true);
    expect(byLabel('Compose email (Bcc)').hasAttribute('href')).toBe(false);
    expect(byLabel('Compose email (Bcc)').getAttribute('aria-disabled')).toBe('true');
  });

  test('keeps clearing the cache disabled until it has finished', () => {
    const { panel } = buildPanel();

    panel.update(exampleville, 1, 3);

    expect(byLabel('Clear cache and recheck').disabled).toBe(true);
  });

  test('clears the cache and rechecks when asked, once finished', () => {
    const { panel, options } = buildPanel();
    panel.finish([exampleville], { stopped: false });

    byLabel('Clear cache and recheck').click();

    expect(byLabel('Clear cache and recheck').disabled).toBe(false);
    expect(options.onClearCache).toHaveBeenCalledTimes(1);
  });

  test('stops when the Stop button is pressed', () => {
    const { panel, options } = buildPanel();

    panel.update(exampleville, 1, 3);
    byLabel('Stop').click();

    expect(options.onStop).toHaveBeenCalledTimes(1);
  });

  test('enables copying and composing when finished, and removes Stop', () => {
    const { panel } = buildPanel();
    const contacts = [exampleville, guessed, unavailable];
    contacts.forEach((contact, index) => panel.update(contact, index + 1, 3));

    panel.finish(contacts, { stopped: false });

    expect(byLabel('Copy list').disabled).toBe(false);
    expect(byLabel('Copy addresses only').disabled).toBe(false);
    expect(byLabel('Compose email (Bcc)').getAttribute('href')).toBe(
      'mailto:?bcc=exampleville%40parkrun.com,sampletown%40parkrun.com'
    );
    expect(byLabel('Compose email (Bcc)').hasAttribute('aria-disabled')).toBe(false);
    expect(byLabel('Stop')).toBeUndefined();
    expect(document.querySelector('[role="status"]').textContent).toBe(
      '3 neighbours: 1 email found, 1 guessed, 1 unavailable'
    );
  });

  test('says when the list is partial because it was stopped', () => {
    const { panel } = buildPanel();
    panel.update(exampleville, 1, 3);

    panel.finish([exampleville], { stopped: true });

    expect(document.querySelector('[role="status"]').textContent).toBe(
      'Partial list (stopped at 1 of 3 neighbours): 1 email found, 0 guessed, 0 unavailable'
    );
  });

  test('copies the full list, then reports it', async () => {
    const { panel, options } = buildPanel();
    const contacts = [exampleville, unavailable];
    contacts.forEach((contact, index) => panel.update(contact, index + 1, 2));
    panel.finish(contacts, { stopped: false });

    byLabel('Copy list').click();
    await Promise.resolve();
    await Promise.resolve();

    expect(options.copyText).toHaveBeenCalledWith(
      '"Exampleville (2.5km)" <exampleville@parkrun.com>\n"Testburgh (9.0km)" <email unavailable>'
    );
    expect(document.querySelector('[role="status"]').textContent).toContain('Copied the list');
  });

  test('copies only the known addresses', async () => {
    const { panel, options } = buildPanel();
    const contacts = [exampleville, guessed, unavailable];
    contacts.forEach((contact, index) => panel.update(contact, index + 1, 3));
    panel.finish(contacts, { stopped: false });

    byLabel('Copy addresses only').click();
    await Promise.resolve();
    await Promise.resolve();

    expect(options.copyText).toHaveBeenCalledWith(
      'exampleville@parkrun.com, sampletown@parkrun.com'
    );
    expect(document.querySelector('[role="status"]').textContent).toContain('Copied 2 addresses');
  });

  test('reports when copying fails', async () => {
    const { panel } = buildPanel({
      copyText: jest.fn().mockRejectedValue(new Error('denied')),
    });
    panel.finish([exampleville], { stopped: false });
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});

    byLabel('Copy list').click();
    await Promise.resolve();
    await Promise.resolve();

    expect(document.querySelector('[role="status"]').textContent).toContain('Could not copy');
    error.mockRestore();
  });
});
