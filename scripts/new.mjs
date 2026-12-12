#!/usr/bin/env node
// Create a new blog post:
//   npm run new "My post title"
//   npm run new "My post title" -- --mdx     (to use components like <Plot>)
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const mdx = args.includes('--mdx');
const title = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new "Post title"   (add -- --mdx for components)');
  process.exit(1);
}

const date = new Date().toISOString().slice(0, 10);
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const file = path.join('content/posts', `${date}-${slug}.${mdx ? 'mdx' : 'md'}`);
if (fs.existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

const body = `---
title: "${title.replace(/"/g, '\\"')}"
date: ${date}
description: ""
tags: []
draft: true   # set to false (or delete this line) to publish
---
${mdx ? "\nimport Plot from '@components/Plot.astro';\n" : ''}
Intro paragraph. Inline math like $e^{i\\pi} + 1 = 0$.

## First section

$$
\\int_0^1 x^2 \\, dx = \\frac{1}{3} \\label{eq-first}
$$

Refer to it as $\\eqref{eq-first}$.

:::theorem[Optional name]{#thm-main}
Statement of the theorem.
:::

:::proof
Proof goes here.
:::

::::problem{difficulty=1 topic="analysis"}
State a problem for the reader.

:::hint
A nudge.
:::

:::solution
The full solution.
:::
::::
`;

fs.writeFileSync(file, body);
console.log(`Created ${file}\nRun \`npm run dev\` and open http://localhost:4321/blog/${slug}/`);
