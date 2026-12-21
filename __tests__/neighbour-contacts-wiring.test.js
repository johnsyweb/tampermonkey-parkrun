const feature = (eventname, EventShortName, lon, lat) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [lon, lat] },
  properties: { eventname, EventShortName, countrycode: 3, seriesid: 1 },
});

const events = {
  events: {
    features: [
      feature('currentevent', 'Kirkdale Reserve', 144.98, -37.77),
      feature('exampleville', 'Exampleville', 144.95, -37.78),
      feature('farawayplace', 'Faraway Place', 150.0, -33.0),
    ],
  },
};

const footerPage = (email) =>
  `<footer><div id="footerStats"><div><p><a href="mailto:${email}">${email}</a></p></div></div></footer>`;

const respond = (url) => {
  if (url.endsWith('events.json')) return { ok: true, json: async () => events };
  const eventName = url.split('/')[3];
  return { ok: true, text: async () => footerPage(`${eventName}@parkrun.com`) };
};

const loadScriptAt = async (path) => {
  window.history.pushState({}, '', path);
  document.body.innerHTML =
    '<h1>Kirkdale Reserve parkrun</h1><table class="Results-table"></table>';
  jest.isolateModules(() => require('../src/parkrun-cancellation-impact.user.js'));
  await jest.advanceTimersByTimeAsync(5000);
};

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.useFakeTimers();
  localStorage.clear();
  global.fetch = jest.fn(async (url) => respond(url));
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
  document.body.innerHTML = '';
  delete global.fetch;
});

describe('neighbour contacts wiring', () => {
  test('lists the neighbours instead of the analysis when the hash is present', async () => {
    await loadScriptAt('/currentevent/results/eventhistory/#notify-neighbours');

    const entries = Array.from(document.querySelectorAll('.parkrun-notify-neighbours li')).map(
      (li) => li.textContent
    );
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatch(/^"Exampleville \(\d+\.\dkm\)" <exampleville@parkrun\.com>$/);
    expect(document.querySelector('.parkrun-cancellation-impact')).toBeNull();
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost/exampleville/results/eventhistory/'
    );
    expect(global.fetch).not.toHaveBeenCalledWith(expect.stringContaining('farawayplace'));
  });

  test('leaves the page alone when the hash is absent', async () => {
    await loadScriptAt('/currentevent/results/eventhistory/');

    expect(document.querySelector('.parkrun-notify-neighbours')).toBeNull();
  });
});
