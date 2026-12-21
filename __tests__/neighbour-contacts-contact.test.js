const fs = require('fs');
const path = require('path');
const {
  buildMailtoLink,
  formatContactEntry,
  guessContactEmail,
  isNotifyNeighboursRequested,
  joinContactAddresses,
  joinContactEntries,
  parseContactPage,
} = require('../src/parkrun-cancellation-impact.user.js');

const fixture = (name) => fs.readFileSync(path.join(__dirname, '..', 'test-data', name), 'utf8');

describe('isNotifyNeighboursRequested', () => {
  test('is true for the notify-neighbours hash', () => {
    expect(isNotifyNeighboursRequested('#notify-neighbours')).toBe(true);
  });

  test.each(['', '#', '#notify', '#notify-neighbours-please', '#Notify-Neighbours'])(
    'is false for %p',
    (hash) => {
      expect(isNotifyNeighboursRequested(hash)).toBe(false);
    }
  );
});

describe('parseContactPage', () => {
  test('reads the contact email from the Kirkdale Reserve footer', () => {
    const html = fixture('results | Kirkdale Reserve parkrun.html');

    expect(parseContactPage(html)).toEqual({
      blocked: false,
      email: expect.stringMatching(/^[a-z]+@parkrun\.com$/),
    });
  });

  test('reads the contact email from the Albert parkrun footer', () => {
    const html = fixture('future roster | Albert parkrun, Melbourne.html');

    expect(parseContactPage(html)).toEqual({
      blocked: false,
      email: expect.stringMatching(/^[a-z]+@parkrun\.com$/),
    });
  });

  test('reports no email when the footer has no contact link', () => {
    const html = fixture('1001388.html');

    expect(parseContactPage(html)).toEqual({ blocked: false, email: null });
  });

  test('ignores footer links that are not mailto links', () => {
    const html =
      '<footer><div id="footerStats"><div><p><a href="https://example.com/">Site</a></p></div></div></footer>';

    expect(parseContactPage(html)).toEqual({ blocked: false, email: null });
  });

  test('drops any query string from the mailto link', () => {
    const html =
      '<footer><div id="footerStats"><div><p><a href="mailto:a@example.com?subject=Hi">a</a></p></div></div></footer>';

    expect(parseContactPage(html).email).toBe('a@example.com');
  });

  test('reports a block when the page asks us to confirm we are human', () => {
    const html =
      "<html><head><title>Let's confirm you are human</title></head><body><h1>Let's confirm you are human</h1></body></html>";

    expect(parseContactPage(html)).toEqual({ blocked: true, email: null });
  });

  test('reports a block when only the title asks us to confirm we are human', () => {
    const html =
      '<html><head><title>Let’s confirm you are human</title></head><body><p>Begin</p></body></html>';

    expect(parseContactPage(html)).toEqual({ blocked: true, email: null });
  });

  test('reports a block when the page is the WAF challenge', () => {
    const html = '<html><body><h1>JavaScript is disabled</h1></body></html>';

    expect(parseContactPage(html)).toEqual({ blocked: true, email: null });
  });
});

describe('guessContactEmail', () => {
  test('uses the event name from its web address at parkrun.com', () => {
    expect(guessContactEmail('currentevent')).toBe('currentevent@parkrun.com');
  });

  test('keeps the full 30-character event name', () => {
    expect(guessContactEmail('imaginarynatureconservationres')).toBe(
      'imaginarynatureconservationres@parkrun.com'
    );
  });

  test('drops the hyphen from juniors events', () => {
    expect(guessContactEmail('madeupmeadows-juniors')).toBe('madeupmeadowsjuniors@parkrun.com');
  });
});

describe('formatContactEntry', () => {
  test('formats name, distance and email', () => {
    expect(
      formatContactEntry({
        name: 'Exampleville',
        distance: 2.54,
        email: 'exampleville@parkrun.com',
      })
    ).toBe('"Exampleville (2.5km)" <exampleville@parkrun.com>');
  });

  test('accepts a distance that is already a string', () => {
    expect(
      formatContactEntry({ name: 'Exampleville', distance: '2.5', email: 'p@example.com' })
    ).toBe('"Exampleville (2.5km)" <p@example.com>');
  });

  test('marks a missing email as unavailable', () => {
    expect(formatContactEntry({ name: 'Exampleville', distance: 2.5, email: null })).toBe(
      '"Exampleville (2.5km)" <email unavailable>'
    );
  });

  test('escapes quotes and backslashes in the name', () => {
    expect(formatContactEntry({ name: 'The "Best" \\ run', distance: 1, email: 'a@b.c' })).toBe(
      '"The \\"Best\\" \\\\ run (1.0km)" <a@b.c>'
    );
  });
});

describe('joining contacts', () => {
  const contacts = [
    { name: 'Exampleville', distance: 2.5, email: 'exampleville@parkrun.com' },
    { name: 'Sampletown', distance: 7.25, email: null },
    { name: 'Testburgh', distance: 9, email: 'testburgh@parkrun.com' },
  ];

  test('joinContactEntries lists every neighbour, one per line, in order', () => {
    expect(joinContactEntries(contacts)).toBe(
      [
        '"Exampleville (2.5km)" <exampleville@parkrun.com>',
        '"Sampletown (7.3km)" <email unavailable>',
        '"Testburgh (9.0km)" <testburgh@parkrun.com>',
      ].join('\n')
    );
  });

  test('joinContactAddresses lists only known addresses, comma separated', () => {
    expect(joinContactAddresses(contacts)).toBe('exampleville@parkrun.com, testburgh@parkrun.com');
  });

  test('joinContactAddresses is empty when there are no known addresses', () => {
    expect(joinContactAddresses([contacts[1]])).toBe('');
  });
});

describe('buildMailtoLink', () => {
  test('puts the addresses in Bcc, encoded', () => {
    expect(buildMailtoLink(['a@example.com', 'b+c@example.com'])).toBe(
      'mailto:?bcc=a%40example.com,b%2Bc%40example.com'
    );
  });

  test('has no link when there are no addresses', () => {
    expect(buildMailtoLink([])).toBeNull();
  });
});
