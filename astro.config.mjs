// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import rehypeCitation from 'rehype-citation';
import remarkTikz from './src/plugins/remark-tikz.mjs';
import remarkMathEnv from './src/plugins/remark-math-env.mjs';
import fs from 'node:fs';
import YAML from 'yaml';
import macros from './content/macros.mjs';

const profile = YAML.parse(fs.readFileSync('content/profile.yaml', 'utf8'));

// rehype-citation rewrites its `bibliography` list in place on every file,
// so give it a fresh copy each time.
/** @this {any} */
function rehypeCite() {
  const cite = /** @type {any} */ (rehypeCitation);
  return async (/** @type {any} */ tree, /** @type {any} */ file) => {
    await cite.call(this, {
      path: process.cwd(),
      bibliography: ['content/references.bib', 'content/papers.bib'],
      csl: 'vancouver',
      linkCitations: true,
    })(tree, file);
    tidy(tree);
  };
}

// Small typographic fixes on the final HTML tree:
//  - citations use [2], so they can't be mistaken for equation refs (2);
//  - a short inline formula keeps its trailing punctuation on the same line.
/** @param {any} node */
function tidy(node) {
  const kids = node.children;
  if (!kids || node.properties?.className?.includes?.('nowrap')) return;
  const text = (/** @type {any} */ n) => (n.type === 'text' ? n.value : (n.children ?? []).map(text).join(''));
  if (String(node.properties?.id ?? '').startsWith('citation--')) {
    const first = kids[0], last = kids[kids.length - 1];
    if (first?.type === 'text') first.value = first.value.replace(/^\(/, '[');
    if (last?.type === 'text') last.value = last.value.replace(/\)$/, ']');
  }
  for (let i = 0; i < kids.length - 1; i++) {
    const k = kids[i], next = kids[i + 1];
    const isInlineMath = k.type === 'element' && k.properties?.className?.includes?.('katex');
    const m = next.type === 'text' && next.value.match(/^[.,;:!?)]+/);
    if (!isInlineMath || !m) continue;
    const tex = text(k).length;
    if (tex > 60) continue;
    next.value = next.value.slice(m[0].length);
    kids[i] = { type: 'element', tagName: 'span', properties: { className: ['nowrap'] }, children: [k, { type: 'text', value: m[0] }] };
  }
  kids.forEach(tidy);
}

export default defineConfig({
  site: profile.url,
  trailingSlash: 'always',
  // Prefetch pages when a link is hovered, so navigation feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkDirective, remarkTikz, remarkMathEnv],
      rehypePlugins: [[rehypeKatex, { macros, strict: false }], rehypeCite],
    }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
