const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  checkSite,
  findMetadataProblems,
} = require('../scripts/check-page-metadata.js');

const page = ({ canonical, ogUrl, description }) => `<!doctype html><html><head>
<meta name="description" content="${description}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:url" content="${ogUrl}" />
</head><body></body></html>`;

const goodDescription = 'x'.repeat(DESCRIPTION_MIN);
const url = 'https://www.johnsy.com/tampermonkey-parkrun/visited-countries/';

describe('findMetadataProblems', () => {
  it('accepts a page whose og:url matches its canonical and description is in range', () => {
    const html = page({ canonical: url, ogUrl: url, description: goodDescription });

    expect(findMetadataProblems(html)).toEqual({ errors: [], warnings: [] });
  });

  it('reports an og:url that differs from the canonical URL as an error', () => {
    const html = page({
      canonical: url,
      ogUrl: 'https://www.johnsy.com/visited-countries/',
      description: goodDescription,
    });

    expect(findMetadataProblems(html).errors).toEqual([
      `og:url https://www.johnsy.com/visited-countries/ does not match canonical ${url}`,
    ]);
  });

  it('warns when the description is too short or too long', () => {
    const short = page({
      canonical: url,
      ogUrl: url,
      description: 'x'.repeat(DESCRIPTION_MIN - 1),
    });
    const long = page({ canonical: url, ogUrl: url, description: 'x'.repeat(DESCRIPTION_MAX + 1) });

    expect(findMetadataProblems(short).warnings).toEqual([
      `description is ${DESCRIPTION_MIN - 1} characters (want ${DESCRIPTION_MIN}-${DESCRIPTION_MAX})`,
    ]);
    expect(findMetadataProblems(long).warnings).toHaveLength(1);
  });

  it('measures the decoded description, not the escaped HTML', () => {
    const decoded = `${'x'.repeat(DESCRIPTION_MAX - 1)}'`;
    const html = page({ canonical: url, ogUrl: url, description: decoded.replace("'", '&#39;') });

    expect(findMetadataProblems(html).warnings).toEqual([]);
  });

  it('ignores jekyll-redirect-from stubs, which carry a canonical but no og:url', () => {
    const stub = `<html><head><meta http-equiv="refresh" content="0; url=${url}">
<link rel="canonical" href="${url}"></head></html>`;

    expect(findMetadataProblems(stub)).toEqual({ errors: [], warnings: [] });
  });

  it('ignores redirect stubs that carry no metadata', () => {
    const stub = '<html><head><meta http-equiv="refresh" content="0; url=/"></head></html>';

    expect(findMetadataProblems(stub)).toEqual({ errors: [], warnings: [] });
  });
});

describe('checkSite', () => {
  it('reports problems per page path across a built site directory', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-page-metadata-'));
    fs.mkdirSync(path.join(dir, 'a'));
    fs.writeFileSync(
      path.join(dir, 'a', 'index.html'),
      page({ canonical: url, ogUrl: 'https://www.johnsy.com/a/', description: goodDescription })
    );

    const result = checkSite(dir);

    expect(result.errors).toEqual([
      `a/index.html: og:url https://www.johnsy.com/a/ does not match canonical ${url}`,
    ]);
  });
});
