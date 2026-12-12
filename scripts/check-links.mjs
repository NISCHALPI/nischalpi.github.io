#!/usr/bin/env node
// After `npm run build`: checks that every internal link and image in dist/
// points at a page or file that exists, including #anchors on pages.
// External links aren't fetched (the build stays offline and fast).
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) pages.push(p);
  }
})(DIST);

const idsCache = new Map();
const ids = (file) => {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};
const resolve = (url) => {
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  const p = path.join(DIST, clean);
  if (clean.endsWith('/')) return fs.existsSync(path.join(p, 'index.html')) ? path.join(p, 'index.html') : null;
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  if (fs.existsSync(path.join(p, 'index.html'))) return path.join(p, 'index.html');
  return null;
};

const problems = [];
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const pageUrl = '/' + path.relative(DIST, page).replace(/index\.html$/, '').replace(/\\/g, '/');
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const url = raw.replace(/&amp;/g, '&');
    if (!url || /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/.test(url)) continue;
    const abs = url.startsWith('#') ? pageUrl + url : url.startsWith('/') ? url : new URL(url, 'http://x' + pageUrl).pathname;
    const target = url.startsWith('#') ? page : resolve(abs);
    if (!target) {
      problems.push(`${pageUrl}: ${attr}="${url}" → no such page or file`);
      continue;
    }
    const hash = url.includes('#') ? decodeURIComponent(url.split('#')[1]) : '';
    if (hash && target.endsWith('.html') && !ids(target).has(hash)) problems.push(`${pageUrl}: link to "${url}" → no element with id "${hash}"`);
  }
}

if (problems.length) {
  console.error(`Broken links (${problems.length}):\n` + [...new Set(problems)].map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log(`Links OK: checked ${pages.length} pages.`);
