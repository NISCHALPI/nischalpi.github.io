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
  return (/** @type {any} */ tree, /** @type {any} */ file) =>
    cite.call(this, {
      path: process.cwd(),
      bibliography: ['content/references.bib', 'content/papers.bib'],
      csl: 'vancouver',
      linkCitations: true,
    })(tree, file);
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
