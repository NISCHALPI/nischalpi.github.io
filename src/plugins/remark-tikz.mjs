// Turns ```tikz and ```tikzcd code blocks into inline SVG at build time.
//
// Compiled SVGs are cached in src/tikz-cache/ (commit that folder). The
// GitHub build then reuses the cache and never needs LaTeX; only a new or
// changed diagram needs `latex` + `dvisvgm` on your machine.
//
//   ```tikz caption="The unit circle" scale=2.5
//   \draw (0,0) circle (1);
//   ```
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { fromHtml } from 'hast-util-from-html';

const CACHE = path.resolve('src/tikz-cache');
const PREAMBLE = String.raw`\documentclass[tikz,border=3pt]{standalone}
\usepackage{amsmath,amssymb,tikz-cd}
\usetikzlibrary{arrows.meta,calc,positioning,decorations.markings,patterns}
\begin{document}`;

function compile(tex) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tikz-'));
  try {
    fs.writeFileSync(path.join(dir, 'fig.tex'), tex);
    execFileSync('latex', ['-interaction=nonstopmode', '-halt-on-error', 'fig.tex'], { cwd: dir, stdio: 'pipe' });
    execFileSync('dvisvgm', ['--no-fonts', '--exact-bbox', '--optimize', '-o', 'fig.svg', 'fig.dvi'], {
      cwd: dir,
      stdio: 'pipe',
    });
    return fs
      .readFileSync(path.join(dir, 'fig.svg'), 'utf8')
      .replace(/<\?xml[^>]*\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/g, '')
      .replace(/(stroke|fill)=(['"])#000(000)?\2/g, '$1="currentColor"')
      .replace(/<svg /, '<svg fill="currentColor" stroke="currentColor" stroke-width="0" ')
      .trim();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export default function remarkTikz() {
  return (tree, file) => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'tikz' && node.lang !== 'tikzcd') return;
      let body = node.value;
      if (node.lang === 'tikzcd') body = `\\begin{tikzcd}\n${body}\n\\end{tikzcd}`;
      else if (!/\\begin\{tikzpicture\}/.test(body)) body = `\\begin{tikzpicture}\n${body}\n\\end{tikzpicture}`;
      const tex = `${PREAMBLE}\n${body}\n\\end{document}\n`;
      const hash = createHash('sha256').update(tex).digest('hex').slice(0, 16);
      const cached = path.join(CACHE, `${hash}.svg`);

      let svg;
      if (fs.existsSync(cached)) {
        svg = fs.readFileSync(cached, 'utf8');
      } else {
        try {
          svg = compile(tex);
          fs.mkdirSync(CACHE, { recursive: true });
          fs.writeFileSync(cached, svg);
        } catch (err) {
          const log = String(err.stdout || err.message).split('\n').filter((l) => l.startsWith('!')).join(' ');
          file.message(`TikZ diagram not compiled (${log || 'is LaTeX installed?'}). Showing its source instead.`, node);
          return;
        }
      }

      // TeX points are small on screen: draw diagrams at twice their pt size in px.
      const scale = Number(/scale=([\d.]+)/.exec(node.meta || '')?.[1] || 2);
      svg = svg.replace(/(width|height)=(['"])([\d.]+)pt\2/g, (_, k, _q, v) => `${k}="${(v * scale).toFixed(1)}"`);
      const caption = /caption="([^"]*)"/.exec(node.meta || '')?.[1];
      const children = fromHtml(svg, { fragment: true, space: 'svg' }).children;
      if (caption) children.push({ type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] });
      parent.children[index] = {
        type: 'tikzFigure',
        data: { hName: 'figure', hProperties: { className: ['tikz'] }, hChildren: children },
      };
    });
  };
}
