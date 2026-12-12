# Math academic site template

A fast personal site for a mathematician: blog with real math typesetting, research, teaching with per-course notes, a notes library and projects. Built with [Astro](https://astro.build). Math is rendered with KaTeX when the site is built, so pages ship almost no JavaScript.

**Everything about you lives in `content/`.** The rest of the repo is the template; you shouldn't need to touch it.

```
content/
  profile.yaml      ← name, bio, links, photo, CV, interests, which sections to show,
                      comments and analytics. Start here.
  posts/            blog posts (.md, or .mdx for plots and interactive figures)
  papers.bib        your papers (Research page)
  references.bib    works you cite in posts
  courses.yaml      courses you teach; each gets a page at /teaching/<id>/
  notes.yaml        course notes and library notes
  books.yaml        "Books to get started" on /notes
  projects.yaml     Projects page
  talks.yaml        talks (Research page)
  macros.mjs        your LaTeX macros (\R, \E, ...)
public/             files served as-is: photo, cv.pdf, notes/*.pdf
```

If a field in any of these files is wrong, the build stops and names the file and field.

## Make it yours

1. Click **Use this template** on GitHub (or fork), and name the repo `<username>.github.io`.
2. Edit `content/profile.yaml`: set `url`, `name`, `bio` and your links. Blank any field to hide it.
3. Replace `public/profile.jpg` with your photo. Put your CV at `public/cv.pdf` and set `cv: /cv.pdf`.
4. Delete the example posts, courses, notes and papers in `content/` (they're marked `[Placeholder]`), and add your own.
5. In the GitHub repo: **Settings → Pages → Source: GitHub Actions**. Every push to `main` now builds and publishes the site.

Optional:
- **Logo:** replace the glyph paths in `src/components/Logo.astro` and `public/favicon.svg`, then run `npm run icons` to regenerate the phone icons.
- **Colours:** the palette is the list of `--` variables at the top of `src/styles/global.css` (dark theme, then light).

## Everyday tasks

| I want to… | Do this |
|---|---|
| Preview the site | `npm run dev`, then open http://localhost:4321 |
| Write a post | `npm run new "Post title"` creates `content/posts/<date>-post-title.md` |
| Write a post with plots / interactive figures | `npm run new "Post title" -- --mdx` |
| Publish a draft | delete `draft: true` from the post's front matter |
| Add a paper | `npm run add-paper 2401.12345` (arXiv id) or `npm run add-paper 10.xxxx/yyyy` (DOI) |
| Add a course | add an entry to `content/courses.yaml` with an `id` (e.g. `math151-fall25`). Mark this semester's with `current: true` |
| Post course notes | `npm run add-note week3.pdf "Week 3: sequences" math151-fall25` (shows on that course's page) |
| Add notes to the library | `npm run add-note measure.pdf "Measure theory cheat sheet" Analysis` (shows on `/notes` under that topic) |
| Add student feedback | add it under the course's `reviews:` in `content/courses.yaml` |
| Add a book | add an entry to `content/books.yaml` (needs a `level`: intro, undergrad or grad; `rating` 1–5 is optional) |
| Add a talk / project | add an entry to `content/talks.yaml` or `content/projects.yaml` |
| Hide a section | set it to `false` under `sections:` in `content/profile.yaml` |
| Add a LaTeX macro | edit `content/macros.mjs` |
| Check everything before pushing | `npm test` (type check, build, broken-link check) |
| Deploy | push to `main` |

## Writing math

```md
Inline $e^{i\pi} + 1 = 0$, display:

$$
\int_0^1 x^2\,dx = \tfrac13 \label{eq-int}
$$

Numbered only when labelled. Refer with $\eqref{eq-int}$ → (1), $\ref{thm-main}$ → 1, $\cref{thm-main}$ → Theorem 1.

:::theorem[Optional name]{#thm-main}
Statement.
:::

:::proof
Ends with ∎ automatically.
:::
```

Environments: `theorem`, `lemma`, `proposition`, `corollary`, `conjecture`, `definition`, `example`, `remark`, `exercise` (one shared counter), `proof`. Any other name, such as `:::note`, becomes a plain callout box.

**Problems with hidden hints and solutions** (no JavaScript; uses `<details>`). Note the outer fence has four colons:

```md
::::problem{difficulty=2 topic="analysis"}
Prove that ...

:::hint
A nudge.
:::

:::solution
The full solution.
:::
::::
```

**Margin notes:** `:sidenote[Text of the note.]` These sit in the margin on wide screens; on smaller screens, tap the number.

**Citations:** `[@euler1748]`, using keys from `content/references.bib` or `content/papers.bib`. A numbered reference list is added at the end of the post.

**Diagrams (TikZ):**

````md
```tikz caption="The unit circle" scale=2
\draw (0,0) circle (1);
```

```tikzcd
A \arrow[r, "f"] \arrow[d] & B \arrow[d] \\
C \arrow[r] & D
```
````

Each diagram is compiled once with your local LaTeX (`latex` and `dvisvgm`) and cached in `src/tikz-cache/`. Commit that folder, and the GitHub build never needs LaTeX.

**Plots and interactive figures** (in `.mdx` posts):

```mdx
import Plot from '@components/Plot.astro';

<Plot fn={['sin(x)', 'x^2/4']} xmin={-4} xmax={4} caption="Rendered as SVG at build time." />
```

`src/components/UnitCircle.astro` is an example of an interactive figure. Its script loads only on posts that use it.

**MDX caveat:** in `.mdx` files, `{`, `}` and `<` outside of math are read as code. Use a plain `.md` post unless you need components.

## Built in

- **Exam timer** at `/timer/`: no ads. It alerts at half time, 5 minutes and 2 minutes left (flash, chime, optional desktop notification), the clock turns yellow then red, and it has fullscreen for projectors. It keeps running through a page reload. Linked from Teaching and the current course page.
- **Link previews:** each post gets a preview image (title, date, logo) for Slack, Discord, X and so on, made at build time.
- **Phone home screen:** "Add to Home Screen" uses the logo icon.
- **Printing:** posts and notes print in a light theme without menus; theorem and problem boxes aren't split across pages, and external links are spelled out.
- **Comments (optional):** Giscus, using GitHub Discussions. Enable Discussions on the repo, install https://github.com/apps/giscus, then copy the two ids from https://giscus.app into `comments:` in `content/profile.yaml`.
- **Analytics (optional):** GoatCounter, which uses no cookies, so no consent banner is needed. Put your code under `analytics:` in `content/profile.yaml`.
- **Checks on every push:** the GitHub build runs a type check (catches wrong YAML fields) and a broken-link check (pages, files and `#anchors`) before publishing. Run the same locally with `npm test`.
- **Accessibility:** colour contrast, heading order and labels pass an axe-core audit in both themes; respects reduced-motion settings.

## Template internals

```
src/
  config.ts            reads and checks content/profile.yaml
  content.config.ts    schemas for the files in content/
  components/          Header, Logo, NoteList, Books, Plot, UnitCircle, FourierHero, ...
  layouts/             Base, Post
  pages/               routes (blog, research, teaching, notes, projects, about, og images)
  plugins/             theorem/problem/equation plugin, TikZ plugin
  lib/                 helpers, BibTeX reader, preview-image renderer
  styles/              global.css (colours, print), prose.css (posts)
scripts/               new post, add paper, add note, link checker, icons
```
