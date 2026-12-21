const { runNeighbourContacts } = require('../src/parkrun-cancellation-impact.user.js');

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

const footerPage = (email) =>
  `<footer><div id="footerStats"><div><p><a href="mailto:${email}">${email}</a></p></div></div></footer>`;

const neighbour = (eventname, EventShortName, distance) => ({
  properties: { eventname, EventShortName },
  distance,
});

const memoryStorage = () => {
  const items = new Map();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: (key) => items.delete(key),
    key: (index) => Array.from(items.keys())[index] ?? null,
    get length() {
      return items.size;
    },
  };
};

const status = () => document.querySelector('[role="status"]').textContent;

const run = (overrides = {}) =>
  runNeighbourContacts({
    doc: document,
    styles,
    neighbours: [
      neighbour('exampleville', 'Exampleville', 2.5),
      neighbour('sampletown', 'Sampletown', 7),
    ],
    origin: 'https://www.parkrun.com.au',
    fetchPage: jest.fn(async (url) => footerPage(`${url.split('/')[3]}@parkrun.com`)),
    storage: memoryStorage(),
    ttlMs: 1000,
    copyText: jest.fn().mockResolvedValue(undefined),
    wait: jest.fn().mockResolvedValue(undefined),
    insertPanel: (element) => document.body.appendChild(element),
    ...overrides,
  });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('runNeighbourContacts', () => {
  test('collects every neighbour, shows the panel and finishes it', async () => {
    const contacts = await run();

    expect(contacts.map((contact) => contact.email)).toEqual([
      'exampleville@parkrun.com',
      'sampletown@parkrun.com',
    ]);
    expect(document.querySelectorAll('li')).toHaveLength(2);
    expect(status()).toBe('2 neighbours: 2 emails found, 0 guessed, 0 unavailable');
  });

  test('shows an empty, finished panel when there are no neighbours', async () => {
    await run({ neighbours: [] });

    expect(status()).toBe('0 neighbours: 0 emails found, 0 guessed, 0 unavailable');
  });

  test('marks the list partial when stopped before every neighbour was checked', async () => {
    const wait = jest.fn(async () => {
      Array.from(document.querySelectorAll('button'))
        .find((b) => b.textContent === 'Stop')
        ?.click();
    });

    const contacts = await run({ wait });

    expect(contacts).toHaveLength(1);
    expect(status()).toBe(
      'Partial list (stopped at 1 of 2 neighbours): 1 email found, 0 guessed, 0 unavailable'
    );
  });

  test('does not call a complete list partial when stopped during the last neighbour', async () => {
    const neighbours = [neighbour('exampleville', 'Exampleville', 2.5)];
    const wait = jest.fn(async () => {
      Array.from(document.querySelectorAll('button'))
        .find((b) => b.textContent === 'Stop')
        ?.click();
    });

    await run({ neighbours, wait });

    expect(status()).toBe('1 neighbour: 1 email found, 0 guessed, 0 unavailable');
  });

  test('links unavailable neighbours to their event history pages', async () => {
    const fetchPage = jest.fn().mockResolvedValue('<html><body><h1>Somewhere</h1></body></html>');

    await run({ fetchPage, neighbours: [neighbour('exampleville', 'Exampleville', 2.5)] });

    expect(document.querySelector('li a').getAttribute('href')).toBe(
      'https://www.parkrun.com.au/exampleville/results/eventhistory/'
    );
  });

  test('clears the cache and rechecks every neighbour when asked', async () => {
    const fetchPage = jest.fn(async (url) => footerPage(`${url.split('/')[3]}@parkrun.com`));
    await run({ fetchPage });
    expect(fetchPage).toHaveBeenCalledTimes(2);

    Array.from(document.querySelectorAll('button'))
      .find((button) => button.textContent === 'Clear cache and recheck')
      .click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(fetchPage).toHaveBeenCalledTimes(4);
    expect(document.querySelectorAll('.parkrun-notify-neighbours')).toHaveLength(1);
    expect(document.querySelectorAll('li')).toHaveLength(2);
  });

  test('uses the cache on a second run', async () => {
    const storage = memoryStorage();
    const fetchPage = jest.fn(async (url) => footerPage(`${url.split('/')[3]}@parkrun.com`));
    await run({ fetchPage, storage });
    document.body.innerHTML = '';

    await run({ fetchPage, storage });

    expect(fetchPage).toHaveBeenCalledTimes(2);
  });
});
