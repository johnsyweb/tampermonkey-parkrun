#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 160;

function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function extractAttribute(html, pattern) {
  const match = html.match(pattern);
  return match ? decodeEntities(match[1].trim()) : '';
}

function isRedirectStub(html) {
  return /<meta\s+http-equiv="refresh"/i.test(html);
}

function findMetadataProblems(html) {
  const canonical = extractAttribute(html, /<link\s+rel="canonical"\s+href="([^"]*)"/);
  const ogUrl = extractAttribute(html, /<meta\s+property="og:url"\s+content="([^"]*)"/);
  const description = extractAttribute(html, /<meta\s+name="description"\s+content="([^"]*)"/);
  const problems = { errors: [], warnings: [] };

  if (isRedirectStub(html) || (!canonical && !ogUrl && !description)) {
    return problems;
  }
  if (ogUrl !== canonical) {
    problems.errors.push(`og:url ${ogUrl} does not match canonical ${canonical}`);
  }
  if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
    problems.warnings.push(
      `description is ${description.length} characters (want ${DESCRIPTION_MIN}-${DESCRIPTION_MAX})`
    );
  }
  return problems;
}

function listHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'vendor' ? [] : listHtmlFiles(fullPath);
    }
    return entry.name.endsWith('.html') ? [fullPath] : [];
  });
}

function checkSite(siteDirectory) {
  const result = { errors: [], warnings: [] };
  for (const file of listHtmlFiles(siteDirectory)) {
    const relative = path.relative(siteDirectory, file);
    const { errors, warnings } = findMetadataProblems(fs.readFileSync(file, 'utf8'));
    result.errors.push(...errors.map((message) => `${relative}: ${message}`));
    result.warnings.push(...warnings.map((message) => `${relative}: ${message}`));
  }
  return result;
}

function main(siteDirectory) {
  const { errors, warnings } = checkSite(siteDirectory);
  warnings.forEach((message) => console.warn(`warning: ${message}`));
  errors.forEach((message) => console.error(`error: ${message}`));
  return errors.length === 0 ? 0 : 1;
}

if (require.main === module) {
  process.exit(main(process.argv[2] || path.join(__dirname, '..', 'docs', '_site')));
}

module.exports = { DESCRIPTION_MAX, DESCRIPTION_MIN, checkSite, findMetadataProblems };
