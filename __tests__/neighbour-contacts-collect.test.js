const {
  collectNeighbourContacts,
  createContactCache,
  fetchContactPage,
  resolveNeighbourContact,
} = require('../src/parkrun-cancellation-impact.user.js');

const footerPage = (email) =>
  `<footer><div id="footerStats"><div><p><a href="mailto:${email}">${email}</a></p></div></div></footer>`;
const wafPage = '<html><body><h1>JavaScript is disabled</h1></body></html>';
const noEmailPage = '<html><body><h1>Somewhere parkrun</h1></body></html>';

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

describe('createContactCache', () => {
  test('returns a stored email until it expires', () => {
    let now = 1000;
    const cache = createContactCache(memoryStorage(), 500, () => now);

    cache.set('exampleville', 'exampleville@parkrun.com');

    expect(cache.get('exampleville')).toBe('exampleville@parkrun.com');
    now = 1499;
    expect(cache.get('exampleville')).toBe('exampleville@parkrun.com');
    now = 1500;
    expect(cache.get('exampleville')).toBeNull();
  });

  test('returns null for an event it has not seen', () => {
    expect(createContactCache(memoryStorage(), 500).get('nowhere')).toBeNull();
  });

  test('returns null when the stored value is corrupt', () => {
    const storage = memoryStorage();
    storage.setItem('parkrun_contact_exampleville', 'not json');

    expect(createContactCache(storage, 500).get('exampleville')).toBeNull();
  });

  test('clears only the cached contacts and reports how many it removed', () => {
    const storage = memoryStorage();
    storage.setItem('parkrun_events_cache', 'keep me');
    storage.setItem('parkrun_history_exampleville', 'keep me too');
    const cache = createContactCache(storage, 500);
    cache.set('exampleville', 'exampleville@parkrun.com');
    cache.set('sampletown', 'sampletown@parkrun.com');

    expect(cache.clear()).toBe(2);

    expect(cache.get('exampleville')).toBeNull();
    expect(cache.get('sampletown')).toBeNull();
    expect(storage.getItem('parkrun_events_cache')).toBe('keep me');
    expect(storage.getItem('parkrun_history_exampleville')).toBe('keep me too');
  });

  test('keeps working when storage refuses writes', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(() => createContactCache(storage, 500).set('exampleville', 'a@b.c')).not.toThrow();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe('resolveNeighbourContact', () => {
  const baseOptions = (overrides = {}) => ({
    eventName: 'exampleville',
    origin: 'https://www.parkrun.com.au',
    fetchPage: jest.fn().mockResolvedValue(footerPage('exampleville@parkrun.com')),
    cache: { get: jest.fn().mockReturnValue(null), set: jest.fn() },
    wait: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  });

  test('scrapes the email from the event history page and caches it', async () => {
    const options = baseOptions();

    const contact = await resolveNeighbourContact(options);

    expect(contact).toEqual({ email: 'exampleville@parkrun.com', source: 'scraped' });
    expect(options.fetchPage).toHaveBeenCalledWith(
      'https://www.parkrun.com.au/exampleville/results/eventhistory/'
    );
    expect(options.cache.set).toHaveBeenCalledWith('exampleville', 'exampleville@parkrun.com');
  });

  test('uses a cached email without fetching', async () => {
    const options = baseOptions({
      cache: { get: jest.fn().mockReturnValue('cached@example.com'), set: jest.fn() },
    });

    expect(await resolveNeighbourContact(options)).toEqual({
      email: 'cached@example.com',
      source: 'scraped',
    });
    expect(options.fetchPage).not.toHaveBeenCalled();
  });

  test('retries once after a WAF block and then succeeds', async () => {
    const fetchPage = jest
      .fn()
      .mockResolvedValueOnce(wafPage)
      .mockResolvedValueOnce(footerPage('exampleville@parkrun.com'));
    const options = baseOptions({ fetchPage });

    expect(await resolveNeighbourContact(options)).toEqual({
      email: 'exampleville@parkrun.com',
      source: 'scraped',
    });
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(options.wait).toHaveBeenCalledTimes(1);
  });

  test('guesses the address at parkrun.com when the WAF blocks both attempts', async () => {
    const options = baseOptions({ fetchPage: jest.fn().mockResolvedValue(wafPage) });

    expect(await resolveNeighbourContact(options)).toEqual({
      email: 'exampleville@parkrun.com',
      source: 'guessed',
    });
    expect(options.fetchPage).toHaveBeenCalledTimes(2);
    expect(options.cache.set).not.toHaveBeenCalled();
  });

  test('reports the email as unavailable when fetching fails twice without a WAF block', async () => {
    const options = baseOptions({ fetchPage: jest.fn().mockRejectedValue(new Error('HTTP 500')) });
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(await resolveNeighbourContact(options)).toEqual({ email: null, source: 'unavailable' });
    expect(options.fetchPage).toHaveBeenCalledTimes(2);
    error.mockRestore();
  });

  test('reports the email as unavailable, without retrying, when the page has none', async () => {
    const options = baseOptions({ fetchPage: jest.fn().mockResolvedValue(noEmailPage) });

    expect(await resolveNeighbourContact(options)).toEqual({ email: null, source: 'unavailable' });
    expect(options.fetchPage).toHaveBeenCalledTimes(1);
  });

  test('does not guess when the retry fails for another reason after a WAF block', async () => {
    const fetchPage = jest
      .fn()
      .mockResolvedValueOnce(wafPage)
      .mockRejectedValueOnce(new Error('HTTP 500'));
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(await resolveNeighbourContact(baseOptions({ fetchPage }))).toEqual({
      email: null,
      source: 'unavailable',
    });
    error.mockRestore();
  });
});

describe('collectNeighbourContacts', () => {
  const neighbour = (eventname, EventShortName, distance) => ({
    properties: { eventname, EventShortName },
    distance,
  });
  const neighbours = [
    neighbour('exampleville', 'Exampleville', 2.5),
    neighbour('sampletown', undefined, 7),
  ];

  test('resolves each neighbour in order, reporting progress as it goes', async () => {
    const resolve = jest
      .fn()
      .mockResolvedValueOnce({ email: 'exampleville@parkrun.com', source: 'scraped' })
      .mockResolvedValueOnce({ email: null, source: 'unavailable' });
    const onContact = jest.fn();

    const contacts = await collectNeighbourContacts({
      neighbours,
      resolve,
      onContact,
      shouldStop: () => false,
      wait: jest.fn().mockResolvedValue(undefined),
    });

    expect(contacts).toEqual([
      {
        eventName: 'exampleville',
        name: 'Exampleville',
        distance: 2.5,
        email: 'exampleville@parkrun.com',
        source: 'scraped',
      },
      {
        eventName: 'sampletown',
        name: 'sampletown',
        distance: 7,
        email: null,
        source: 'unavailable',
      },
    ]);
    expect(onContact).toHaveBeenNthCalledWith(1, contacts[0], 1, 2);
    expect(onContact).toHaveBeenNthCalledWith(2, contacts[1], 2, 2);
    expect(resolve).toHaveBeenNthCalledWith(1, 'exampleville');
  });

  test('stops as soon as it is asked to', async () => {
    const resolve = jest.fn().mockResolvedValue({ email: 'a@b.c', source: 'scraped' });
    let stopped = false;

    const contacts = await collectNeighbourContacts({
      neighbours,
      resolve,
      onContact: () => {
        stopped = true;
      },
      shouldStop: () => stopped,
      wait: jest.fn().mockResolvedValue(undefined),
    });

    expect(contacts).toHaveLength(1);
    expect(resolve).toHaveBeenCalledTimes(1);
  });
});

describe('fetchContactPage', () => {
  const response = (status, body) => ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => body,
  });

  test('returns the page text for a successful response', async () => {
    const fetchFn = jest.fn().mockResolvedValue(response(200, footerPage('a@example.com')));

    expect(await fetchContactPage('https://example.test/a/', fetchFn)).toBe(
      footerPage('a@example.com')
    );
    expect(fetchFn).toHaveBeenCalledWith('https://example.test/a/');
  });

  test('returns the WAF challenge page even though it arrives as an HTTP 405', async () => {
    const fetchFn = jest.fn().mockResolvedValue(response(405, wafPage));

    expect(await fetchContactPage('https://example.test/a/', fetchFn)).toBe(wafPage);
  });

  test('returns the human-verification page, whatever its status, so it counts as a block', async () => {
    const humanCheck = '<html><body><h1>Let’s confirm you are human</h1></body></html>';
    const fetchFn = jest.fn().mockResolvedValue(response(403, humanCheck));

    expect(await fetchContactPage('https://example.test/a/', fetchFn)).toBe(humanCheck);
  });

  test('throws for other unsuccessful responses', async () => {
    const fetchFn = jest.fn().mockResolvedValue(response(500, noEmailPage));

    await expect(fetchContactPage('https://example.test/a/', fetchFn)).rejects.toThrow('HTTP 500');
  });
});
