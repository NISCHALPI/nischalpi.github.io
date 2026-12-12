#!/usr/bin/env node
// Add a paper to content/papers.bib from its arXiv id or DOI:
//   npm run add-paper 2401.12345
//   npm run add-paper 10.1007/s00440-021-01234-5
//   npm run add-paper https://arxiv.org/abs/2401.12345
import fs from 'node:fs';
import { parseBibtex } from '../src/lib/bibtex.mjs';

const FILE = 'content/papers.bib';
const input = (process.argv[2] || '').trim();
if (!input) {
  console.error('Usage: npm run add-paper <arXiv id | DOI | arXiv/doi.org URL>');
  process.exit(1);
}

const arxiv = /(?:arxiv\.org\/(?:abs|pdf)\/|^arxiv:)?(\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})(v\d+)?/i.exec(input);
const doi = /(10\.\d{4,9}\/\S+)/.exec(input);

let bib;
if (doi && !input.includes('arxiv')) {
  const res = await fetch(`https://doi.org/${doi[1]}`, { headers: { Accept: 'application/x-bibtex' } });
  if (!res.ok) throw new Error(`DOI lookup failed (${res.status})`);
  bib = await res.text();
} else if (arxiv) {
  const res = await fetch(`https://arxiv.org/bibtex/${arxiv[1]}`);
  if (!res.ok) throw new Error(`arXiv lookup failed (${res.status})`);
  bib = (await res.text()).replace(/\n}\s*$/, `,\n  arxiv = {${arxiv[1]}}\n}`);
} else {
  console.error(`Could not read "${input}" as an arXiv id or DOI.`);
  process.exit(1);
}

const [entry] = parseBibtex(bib);
if (!entry) throw new Error('No BibTeX entry returned.');
const existing = fs.readFileSync(FILE, 'utf8');
const keys = new Set(parseBibtex(existing).map((e) => e.key));
if (keys.has(entry.key)) {
  console.log(`"${entry.key}" is already in ${FILE}.`);
  process.exit(0);
}

fs.appendFileSync(FILE, `\n${bib.trim()}\n`);
console.log(`Added "${entry.fields.title}" as ${entry.key} to ${FILE}.`);
console.log('Optional: add pdf = {...}, code = {...} or abstract = {...} fields to it.');
