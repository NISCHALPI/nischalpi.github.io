#!/usr/bin/env node
// Regenerate the PNG icons from public/favicon.svg (run after changing the logo):
//   node scripts/make-icons.mjs
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = fs.readFileSync('public/favicon.svg', 'utf8');
const glyph = svg.replace(/<style>.*<\/style>/, '').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const vb = /viewBox="([^"]+)"/.exec(svg)[1].split(/\s+/).map(Number);
// Glyph centred on a dark rounded tile (phones need an opaque square).
for (const [file, size, radius] of [['apple-touch-icon.png', 180, 0], ['icon-512.png', 512, 96], ['icon-192.png', 192, 36]]) {
  const pad = vb[2] * 0.45;
  const w = vb[2] + 2 * pad, hgt = vb[3] + 2 * pad;
  const side = Math.max(w, hgt);
  const x = vb[0] - (side - vb[2]) / 2, y = vb[1] - (side - vb[3]) / 2;
  const r = (radius / size) * side;
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${side} ${side}"><rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${r}" fill="#131916"/><g fill="#a8d8a0">${glyph}</g></svg>`;
  fs.writeFileSync(`public/${file}`, new Resvg(tile, { fitTo: { mode: 'width', value: size } }).render().asPng());
  console.log('wrote public/' + file);
}
