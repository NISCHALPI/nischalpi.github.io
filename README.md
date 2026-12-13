# nischalpi.github.io

My personal site: blog, research, teaching, notes and projects, with real math typesetting. Live at **https://nischalpi.github.io**.

It's built with [Astro](https://astro.build). Math is rendered with KaTeX when the site is built, so readers' browsers do almost no work. Every push to `main` rebuilds and publishes the site automatically.

> **The one rule:** everything about me lives in `content/` (plus files like PDFs and images in `public/`). The rest of the repo is the machinery. To change what the site says, edit `content/`.

**Contents**

1. [One-time setup](#1-one-time-setup)
2. [The everyday loop](#2-the-everyday-loop)
3. [Where everything lives](#3-where-everything-lives)
4. [Profile, links and sections](#4-profile-links-and-sections)
5. [Blog posts](#5-blog-posts)
6. [Writing math and other features](#6-writing-math-and-other-features)
7. [Research: papers and talks](#7-research-papers-and-talks)
8. [Teaching: courses, handouts, exam timer](#8-teaching-courses-handouts-exam-timer)
9. [Notes library and books](#9-notes-library-and-books)
10. [Projects](#10-projects)
11. [Comments and visitor stats](#11-comments-and-visitor-stats)
12. [Look and feel](#12-look-and-feel)
13. [Publishing and troubleshooting](#13-publishing-and-troubleshooting)
14. [Command cheat sheet](#14-command-cheat-sheet)
15. [How the code is organised](#15-how-the-code-is-organised)

---

## 1. One-time setup

You need **Node.js 24** (the version the GitHub build uses) and git.

```bash
git clone git@github.com:NISCHALPI/nischalpi.github.io.git
cd nischalpi.github.io
npm ci
npm run dev
```

Open http://localhost:4321. The page reloads by itself every time you save a file.

**Optional: LaTeX, for TikZ diagrams.** Needed only when you write a *new* TikZ diagram. Install a TeX distribution that provides `latex` and `dvisvgm` (TeX Live does). See [TikZ diagrams](#tikz-diagrams).

## 2. The everyday loop

```bash
npm run dev          # 1. preview while you write (http://localhost:4321)
npm test             # 2. check everything before publishing
git add -A
git commit -m "New post: ..."
git push             # 3. publish (live in about 1–2 minutes)
```

`npm test` runs three checks:
- it type-checks the content files, so a typo in a YAML field is caught here, not on the live site;
- it builds every page;
- it checks every link, file and `#anchor`.

GitHub runs the same checks before publishing, so if `npm test` passes, the deploy will too. You can watch a deploy at **GitHub → Actions → Deploy site**.

## 3. Where everything lives

```
content/
  profile.yaml      name, bio, photo, links, CV, interests, sections on/off, comments, analytics
  posts/            blog posts (.md, or .mdx for plots and interactive figures)
  papers.bib        my papers → Research page
  talks.yaml        my talks → Research page
  references.bib    works I cite in blog posts
  courses.yaml      courses I teach → /teaching and one page per course
  notes.yaml        handouts and notes → course pages and the /notes library
  books.yaml        "Books to get started" → /notes
  projects.yaml     → /projects
  macros.mjs        my LaTeX macros (\R, \E, \norm{...}, ...)

public/             served as-is from the site root
  profile.jpg       → https://nischalpi.github.io/profile.jpg
  notes/*.pdf       → /notes/<file>.pdf
  (cv.pdf, images/, ... anything you add)
```

Every YAML file starts with a comment that lists its fields. Lists appear on the site **in the order they're written in the file**. Talks are the exception: they're sorted by date.

If a field is wrong or missing, the build stops and names the file and the field, e.g. `courses.yaml → 2 → role: Required` (entries are counted from 0).

**Placeholders:** the example entries are marked `[Placeholder]`. Replace or delete them. To find any that are left:

```bash
grep -rn "Placeholder" content/
```

## 4. Profile, links and sections

All of these are set in `content/profile.yaml`:

| Field | What it does |
|---|---|
| `name`, `tagline` | Your name, shown large on the homepage and About, and the small line above it |
| `title`, `description` | The browser-tab title, and the sentence search engines and link previews show |
| `bio` | Paragraph on the homepage and at the top of About |
| `about` | Longer text for the About page. A blank line starts a new paragraph. `[links](https://…)` work |
| `photo` | A file in `public/` (currently `/profile.jpg`) |
| `cv` | Put the PDF at `public/cv.pdf` and write `/cv.pdf`. This adds a "Download CV" button on About |
| `email` | An email icon in the footer and on About |
| `links:` | GitHub, Scholar, ORCID, arXiv, LinkedIn, Mastodon, Bluesky, X, YouTube. Shown as icons in the footer and as a list on About |
| `interests:` | The `ls ~/interests` block on the homepage: a folder name followed by a list of topics |
| `sections:` | Set e.g. `research: false` to hide a whole section and its menu link |
| `comments:` | See [Comments](#comments-giscus) |
| `analytics:` | See [Visitor stats](#visitor-stats-goatcounter) |

An empty value (`''`) hides that field everywhere.

## 5. Blog posts

### Create a post

```bash
npm run new "Fourier series and the heat equation"
```

This creates `content/posts/<today>-fourier-series-and-the-heat-equation.md`, pre-filled with a short example of each main feature.

It starts as a **draft**: you can see it in `npm run dev`, but it isn't published.

For a post with plots or interactive figures, create an `.mdx` file instead:

```bash
npm run new "Fourier series and the heat equation" -- --mdx
```

You can also create the file by hand. The filename becomes the URL: `2026-12-12-my-post.md` → `/blog/my-post/`. The date in the filename only keeps the folder sorted; the date shown on the site comes from the front matter.

### Front matter

This is the block between the `---` lines at the top of each post:

```yaml
---
title: "Fourier series and the heat equation"
date: 2026-12-12
updated: 2027-01-05        # optional: shows "updated 2027-01-05"
description: "Why $e^{ikx}$ diagonalises the Laplacian."
tags: [analysis, pde]
draft: true                # delete this line (or set false) to publish
---
```

- **title** and **date** are required.
- **description** is the one-line summary shown in post lists, link previews and RSS.
  - It may contain `$...$` math.
  - The site renders it as math; previews and RSS get a plain-text version.
- **tags** make topic pages at `/blog/tags/<tag>/` and drive the topic filter on `/blog`. Keep them lowercase with dashes (`number-theory`).
- **draft: true** hides the post from the live site, RSS and the sitemap.

### Headings and the table of contents

Use `##` for sections and `###` for subsections; the post title is the only `#`. On wide screens these headings build the numbered "On this page" sidebar.

### Images

Put the image in `public/images/` and link to it with a path from the site root:

```md
![A sketch of the Cantor set](/images/cantor.png)
```

Prefer SVG, or compressed PNG/JPG under about 300 KB.

### Code

Fenced code blocks are syntax-highlighted in both themes:

````md
```python
import numpy as np
print(np.fft.fft([1, 0, 0, 0]))
```
````

### What every post gets automatically

- A preview image for Slack, Discord or X (title and date, made at build time).
- An entry in the RSS feed (`/rss.xml`).
- A reading time.
- Links to the previous and next posts.
- A comment box, once comments are set up.

### .md or .mdx?

Use **`.md` unless you need a component** such as `<Plot>` or `<UnitCircle>`.

In `.mdx` files, `{`, `}` and `<` *outside of math* are read as code, so a stray `{` in normal text breaks the build. Inside `$...$` they're fine.

## 6. Writing math and other features

Everything in this section works in both `.md` and `.mdx` posts. The best reference is the full working example `content/posts/2026-12-13-concentration-inequalities.mdx`: read its source next to the rendered page.

### Inline and display math

```md
Inline: $e^{i\pi} + 1 = 0$.

Display:

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$
```

Anything KaTeX supports works, e.g. `aligned`, `cases`, `pmatrix` and `\operatorname`. Look up a command at https://katex.org/docs/supported.html.

### Numbered equations and cross-references

An equation gets a number only if it has a `\label`:

```md
$$
\hat f(\xi) = \int_{\R} f(x) e^{-2\pi i x \xi} \, dx \label{eq-fourier}
$$

By $\eqref{eq-fourier}$ ...
```

| You write | You get |
|---|---|
| `$\eqref{eq-fourier}$` | (1), linked to the equation |
| `$\ref{thm-main}$` | 1 |
| `$\cref{thm-main}$` or `$\Cref{thm-main}$` | Theorem 1 |

A label can be any name; the `eq-…` and `thm-…` prefixes just keep them readable. A reference to a label that doesn't exist shows as **??**.

### Theorems, proofs and friends

```md
:::theorem[Plancherel]{#thm-plancherel}
For $f \in L^1 \cap L^2$, $\norm{\hat f}_2 = \norm{f}_2$.
:::

:::proof
Write the proof here. The ∎ is added automatically.
:::
```

- The name in `[...]` is optional.
- The `{#label}` is also optional; you need it only to refer to the box.
- These environments are numbered, and they share one counter: `theorem`, `lemma`, `proposition`, `corollary`, `conjecture`, `definition`, `example`, `remark` and `exercise`.
- `proof` is not numbered.
- **Any other name makes a plain callout box**, e.g. `:::note[Heads up]` … `:::` or `:::warning` … `:::`.

### Problems with hidden hints and solutions

Readers click to reveal each part; this works without JavaScript. **The outer fence has four colons**, so that the inner three-colon blocks can sit inside it:

```md
::::problem{difficulty=2 topic="analysis"}
Prove that $\sum_{n \ge 1} 1/n^2$ converges.

:::hint
Compare with $\int_1^\infty x^{-2} \, dx$.
:::

:::solution
The full solution.
:::
::::
```

- `difficulty` is 1, 2 or 3, shown as dots.
- `topic` is a label shown in the corner.
- Inside a problem you can use `:::hint`, `:::solution` and `:::answer`, as many as you like.

### Margin notes

```md
Fermat claimed he had a proof.:sidenote[He wrote this in the margin of his copy of Diophantus.]
```

On wide screens the note sits in the right margin. On phones a small number appears; tapping it shows the note.

### Citations

1. Add the BibTeX entry to `content/references.bib`. Entries in `content/papers.bib` (your own papers) can be cited too.
2. Cite it by its key:

```md
See Vershynin [@vershynin2018], or for both [@vershynin2018; @blm2013].
```

Citations print as [1] or [1, 2], and a numbered **References** list is added at the end of the post automatically. A key that isn't in either `.bib` file shows as the literal text `[@key]`.

> In `.bib` files, never type an `@` in a comment line: BibTeX reads it as the start of a new entry.

### Your own macros

`content/macros.mjs` already defines `\R`, `\C`, `\N`, `\Z`, `\Q`, `\E`, `\Prob`, `\Var`, `\eps`, `\abs{x}`, `\norm{x}`, `\inner{x}{y}` and `\d`. To add one:

```js
'\\Hom': '\\operatorname{Hom}',
'\\set': '\\left\\{#1\\right\\}',     // #1 is the first argument: \set{x : x > 0}
```

Backslashes are doubled because this is a JavaScript file. Macros work in posts, in paper titles and abstracts, and in descriptions.

### TikZ diagrams

````md
```tikz caption="The unit circle" scale=2
\draw[->] (-1.3,0) -- (1.3,0);
\draw[->] (0,-1.3) -- (0,1.3);
\draw (0,0) circle (1);
```

```tikzcd caption="A commutative square."
A \arrow[r, "f"] \arrow[d, "g"'] & B \arrow[d] \\
C \arrow[r] & D
```
````

- Write only the *inside* of the picture. The `tikzpicture` or `tikzcd` environment is added for you.
- `scale` sets the size (default 2) and `caption` is optional.
- Available packages: `amsmath`, `amssymb` and `tikz-cd`.
- Available TikZ libraries: `arrows.meta`, `calc`, `positioning`, `decorations.markings` and `patterns`.
- Black lines and text automatically follow the light/dark theme.

**How diagrams are built:**
- The first time `npm run dev` or `npm run build` sees a new or changed diagram, it compiles it with your local `latex` and `dvisvgm`.
- The result is saved as an SVG in `src/tikz-cache/`. **Commit that folder.**
- GitHub's build reuses the cached SVGs, so it never needs LaTeX.
- If a diagram has no cached SVG and LaTeX isn't available, or the TikZ has an error, the build prints a warning and the page shows the diagram's source code instead of the picture. So check new diagrams in `npm run dev` before pushing.

### Plots (`.mdx` only)

```mdx
import Plot from '@components/Plot.astro';

<Plot
  fn={['sin(x)', 'x - x^3/6']}
  xmin={-4} xmax={4} ymin={-2} ymax={2}
  labels={['$\\sin x$', '$x - x^3/6$']}
  caption="Taylor polynomial of $\sin$ at $0$."
/>
```

- **fn** is one formula or a list, written in terms of `x`. You can use `^`, `sin`, `cos`, `exp`, `log`, `sqrt`, `abs`, `PI`, `E` and anything else in JavaScript's `Math`.
- **xmin** and **xmax** are optional (default −5 to 5).
- **ymin** and **ymax** are optional; if left out, they're chosen automatically.
- **labels** (the legend) and **caption** may contain `$...$` math.
  - Inside `{['...']}`, double the backslashes: `'$\\sin x$'`.
  - Inside a plain `caption="..."`, use single backslashes: `$\sin$`.
- The plot is drawn as an SVG at build time, so readers don't download any plotting library.

### Interactive figures (`.mdx` only)

`src/components/UnitCircle.astro` is a worked example: a slider that moves $e^{i\theta}$ around the unit circle. Its script loads only on posts that use it. To make your own figure, copy that file and change it. To use the original:

```mdx
import UnitCircle from '@components/UnitCircle.astro';

<UnitCircle caption="Drag the slider: at $\theta = \pi$ the point lands on $-1$." />
```

## 7. Research: papers and talks

### Papers (`content/papers.bib`)

The quickest way is from an arXiv id or a DOI:

```bash
npm run add-paper 2401.12345
npm run add-paper 10.1007/s00440-021-01234-5
npm run add-paper https://arxiv.org/abs/2401.12345
```

This fetches the BibTeX and adds it to the file. You can also paste BibTeX in by hand.

- An entry with a `journal` or `booktitle` field is listed under **Publications**; anything else goes under **Preprints**.
- Your own name, written exactly as `name:` in `profile.yaml`, is shown in bold among the authors.
- Optional extra fields become buttons or toggles: `arxiv = {2401.12345}`, `pdf = {/papers/x.pdf}`, `code = {https://github.com/...}`, `slides = {...}` and `abstract = {...}`.
- `$...$` math in titles and abstracts is rendered.
- Every entry gets a **bibtex** toggle, so readers can copy the citation.

### Talks (`content/talks.yaml`)

```yaml
- title: "Concentration of measure on the hypercube"
  event: Graduate Analysis Seminar
  location: Texas A&M University
  date: 2026-03-04
  slides: /talks/hypercube.pdf     # optional: a file in public/talks/, or a URL
  video: https://youtube.com/...   # optional
  url: https://...                 # optional: makes the title a link
```

Talks are shown newest first.

## 8. Teaching: courses, handouts, exam timer

### Add a course (`content/courses.yaml`)

```yaml
- id: math251-spring26          # lowercase letters, digits and dashes; used in the URL
  current: true                 # this semester: shown at the top of /teaching
  course: Engineering Mathematics III
  code: MATH 251
  role: Teaching Assistant
  term: Spring 2026
  institution: Texas A&M University
  description: Recitations for multivariable calculus.
  schedule: Recitation MWF 9:10–10:00
  location: BLOC 164
  office_hours: Tue 2–4 pm, BLOC 5xx
  syllabus: /notes/math251-syllabus.pdf   # optional
  reviews:                                # optional, shown as quotes
    - quote: "Made Green's theorem make sense."
      source: anonymous course evaluation
```

The course gets its own page at **`/teaching/math251-spring26/`**; that's the link to give students. The page shows:
- the schedule, location and office hours;
- every handout posted for the course;
- an **Exam timer** button (for current courses).

At the end of the semester, remove `current: true` and the course moves to "Past courses".

### Post a handout to a course

```bash
npm run add-note ~/Downloads/week3.pdf "Week 3: Line integrals" math251-spring26
```

This command:
1. copies the file into `public/notes/`;
2. adds an entry to `content/notes.yaml`;
3. makes the handout appear on that course's page, with its date and file size.

Push, and students can see it. To add a one-line description, open `content/notes.yaml` and fill in the `# description:` line the command left there (remove the `#`).

### Exam timer (`/timer/`)

A clean, ad-free countdown for exams and quizzes:

- Pick a length (5 minutes to 3 hours) or type a custom one, and give the exam an optional name.
- At **half time**, **5 minutes left** and **2 minutes left**, the screen flashes and a chime plays. Desktop notifications are optional.
- The clock turns yellow, then red. At zero it blinks red and counts overtime.
- Keyboard shortcuts:
  - **Space**: start or pause
  - **F**: fullscreen, for a projector
  - **+** / **−**: add or remove a minute
  - **R**: reset
- It keeps correct time even if the laptop sleeps, and a page reload doesn't lose a running timer.

## 9. Notes library and books

### Library notes (`/notes`)

These are notes that aren't tied to one course, grouped by topic:

```bash
npm run add-note ~/Downloads/measure.pdf "Measure theory cheat sheet" Analysis
```

The last argument decides where the note goes:
- a **course id** puts it on that course's page;
- **anything else** puts it in a topic group on `/notes`. Topics are created automatically, so `Probability`, `Topology` or `Qualifying exams` all work.

To link to a file hosted elsewhere instead of a PDF in the repo, add the entry to `content/notes.yaml` by hand, with `file: https://...`.

### Books (`content/books.yaml`)

```yaml
- title: Real Analysis
  author: Royden & Fitzpatrick
  topic: Analysis            # books are grouped by topic, in the order topics first appear
  level: grad                # required: intro, undergrad or grad
  rating: 4                  # optional: 1–5 stars
  note: One line on why it's worth reading.
  url: https://...           # optional
  free: true                 # optional: marks it as legally free online
```

## 10. Projects

`content/projects.yaml`:

```yaml
- name: Random matrix playground
  description: Interactive spectra of random matrices, in the browser.
  tags: [python, probability]
  year: 2026
  repo: https://github.com/NISCHALPI/...
  demo: https://...
```

## 11. Comments and visitor stats

### Comments (giscus)

Comments appear under every blog post and are stored as GitHub Discussions in this repo. Readers sign in with GitHub to comment, and you can moderate from the repo's **Discussions** tab.

While `repo_id` or `category_id` in `profile.yaml` is empty, the site shows no comment box at all. To turn comments on:

1. **Turn on Discussions:** GitHub repo → **Settings → General → Features → Discussions**.
2. **Install the giscus app** on this repo only: https://github.com/apps/giscus.
3. Go to https://giscus.app, enter `NISCHALPI/nischalpi.github.io` and choose the **Announcements** category. Only you and giscus can start new threads there, which is what you want.
4. The page then shows a code snippet containing `data-repo-id="…"` and `data-category-id="…"`. Copy those two values into `content/profile.yaml`:

   ```yaml
   comments:
     repo: NISCHALPI/nischalpi.github.io
     repo_id: R_kgDOO30Pqg
     category: Announcements
     category_id: DIC_kwDO...       # from giscus.app
   ```

5. Push.

The comment box follows the light/dark theme, and it only loads when a reader scrolls near it.

### Visitor stats (GoatCounter)

GoatCounter is free and privacy-friendly. It uses no cookies, so the site needs no consent banner.

Sign up at https://www.goatcounter.com and pick a code (say `nischal`, for `nischal.goatcounter.com`). Then set:

```yaml
analytics:
  goatcounter: nischal
```

## 12. Look and feel

- **Light/dark:** the toggle in the header. A reader's choice is remembered; the default is dark.
- **Colours:** the `--` variables at the top of `src/styles/global.css` (dark theme first, then light).
- **Fonts:** STIX Two (headings, close to LaTeX's look), Inter (body text) and JetBrains Mono (code and labels). They're all bundled with the site, so there's no request to Google Fonts.
- **Logo:** the ℵ₁ mark is in `src/components/Logo.astro` and `public/favicon.svg`. After changing it, run `npm run icons` to regenerate the phone home-screen icons.
- **Menu:** comes from `sections:` in `profile.yaml`; hidden sections drop out of it.
- **Homepage animation:** `src/components/FourierHero.astro` (rotating circles drawing square, sawtooth and triangle waves).

## 13. Publishing and troubleshooting

**How publishing works:** pushing to `main` runs `.github/workflows/deploy.yml`. It installs everything, type-checks, builds, checks links and publishes to GitHub Pages. In the repo, GitHub Pages is set to **Source: GitHub Actions** (Settings → Pages).

**Preview the exact production build:**

```bash
npm run build
npm run preview      # http://localhost:4321, serving the built files
```

| Problem | Fix |
|---|---|
| Build says `content/x.yaml → 3 → field: Required` | Entry 3 (counting from 0) in that file is missing a field. The file's header comment lists the fields |
| Build says `Could not parse expression` or `Unexpected character` in an `.mdx` post | There's a `{`, `}` or `<` in normal text. Move it inside `$...$`, escape it as `\{`, or rename the post to `.md` |
| Math shows as red text | KaTeX doesn't know that command. Check https://katex.org/docs/supported.html, or add a macro |
| A citation shows as `[@key]` | The key isn't in `references.bib` or `papers.bib`. Check the spelling |
| A reference shows `??` | No equation or theorem has that `\label` or `{#label}` |
| A TikZ diagram shows as code | LaTeX isn't installed, or the TikZ has an error (the build log says which). Fix it, build locally, and commit `src/tikz-cache/` |
| A post doesn't appear on the live site | It still has `draft: true` |
| Link check fails | It names the page and the broken link. Fix the path: site paths start and end with `/`, e.g. `/blog/my-post/` |
| Deploy didn't happen | GitHub → Actions → open the failed run. The red step shows the error |
| Comments don't show | See [Comments](#comments-giscus): both ids must be filled in and the giscus app installed |

## 14. Command cheat sheet

| Command | What it does |
|---|---|
| `npm run dev` | Live preview at http://localhost:4321 |
| `npm run new "Title"` | New draft post (add `-- --mdx` for components) |
| `npm run add-paper <arXiv id or DOI>` | Add a paper to `papers.bib` |
| `npm run add-note <file> "Title" <course id or topic>` | Add a handout or library note |
| `npm test` | Type check, build and link check; run before pushing |
| `npm run build`, then `npm run preview` | Build and serve the production site locally |
| `npm run icons` | Regenerate phone icons after changing the logo |
| `git push` | Publish |

## 15. How the code is organised

You shouldn't need this for everyday use.

```
src/
  config.ts            reads and checks content/profile.yaml
  content.config.ts    the allowed fields for every file in content/
  layouts/             Base (header, footer, meta tags), Post (blog post page)
  pages/               one file per route: index, blog/, research, teaching/, notes/,
                       projects, about, timer, 404, rss.xml, og/ (preview images)
  components/          Header, Footer, Logo, PostList, NoteList, Books, Plot,
                       UnitCircle, FourierHero, Giscus, SocialLinks
  plugins/             remark-math-env (theorems, problems, labels, sidenotes),
                       remark-tikz (TikZ → SVG, with cache)
  lib/                 site helpers, BibTeX reader, preview-image renderer
  styles/              global.css (colours, layout, print), prose.css (post typography)
  tikz-cache/          compiled TikZ SVGs (commit these)
scripts/               new post, add-paper, add-note, link checker, icon generator
astro.config.mjs       Markdown pipeline: math, directives, TikZ, KaTeX, citations
.github/workflows/     deploy.yml (build, check and publish on push to main)
```
