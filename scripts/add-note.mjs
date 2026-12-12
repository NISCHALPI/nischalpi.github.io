#!/usr/bin/env node
// Add notes to the site:
//   npm run add-note week3.pdf "Week 3: sequences" math151-fall25     -> that course's page
//   npm run add-note measure.pdf "Measure theory cheat sheet" Analysis  -> the /notes library, under Analysis
// The last argument is a course id from content/courses.yaml, or otherwise a topic name.
// Copies the file into public/notes/ and adds an entry to content/notes.yaml.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const [src, titleArg, where] = process.argv.slice(2);
if (!src || !fs.existsSync(src)) {
  console.error('Usage: npm run add-note <file> ["Title"] [course id | topic]');
  process.exit(1);
}
const courses = (YAML.parse(fs.readFileSync('content/courses.yaml', 'utf8')) ?? []).map((c) => String(c.id));
const isCourse = where && courses.includes(where);

const ext = path.extname(src).toLowerCase();
const base = path.basename(src, ext);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const prefix = where ? slug(where) + '-' : '';
let name = `${prefix}${slug(base) || 'note'}${ext}`;
for (let i = 2; fs.existsSync(path.join('public/notes', name)); i++) name = `${prefix}${slug(base)}-${i}${ext}`;
fs.mkdirSync('public/notes', { recursive: true });
fs.copyFileSync(src, path.join('public/notes', name));

const title = titleArg || base.replace(/[-_]+/g, ' ');
const q = JSON.stringify;
const entry = [
  `- title: ${q(title)}`,
  `  file: /notes/${name}`,
  `  date: ${new Date().toISOString().slice(0, 10)}`,
  ...(where ? [isCourse ? `  course: ${where}` : `  topic: ${q(where)}`] : []),
  `  # description: one line about what's inside`,
].join('\n');
const FILE = 'content/notes.yaml';
fs.writeFileSync(FILE, `${fs.readFileSync(FILE, 'utf8').trimEnd()}\n\n${entry}\n`);
console.log(
  `Added public/notes/${name} as "${title}"` +
    (isCourse ? ` on the ${where} course page.` : where ? ` in the library under "${where}".` : ' in the library.'),
);
if (where && !isCourse && /^[a-z]+\d/.test(where)) console.log(`(No course with id "${where}" in content/courses.yaml, so it was filed as a topic.)`);
