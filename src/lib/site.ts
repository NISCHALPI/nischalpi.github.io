import fs from 'node:fs';
import { getCollection } from 'astro:content';
import katex from 'katex';
import macros from '../../content/macros.mjs';
import { parseBibtex, latexToText, splitAuthors } from './bibtex.mjs';

export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Text with $...$ math (e.g. a paper title) -> safe HTML with KaTeX.
export function mathText(s: string) {
  return s
    .split(/(\$[^$]+\$)/)
    .map((part) =>
      part.startsWith('$') && part.endsWith('$') && part.length > 2
        ? katex.renderToString(part.slice(1, -1), { macros: { ...macros }, throwOnError: false })
        : escapeHtml(latexToText(part)),
    )
    .join('');
}

// Text with $...$ math -> plain text, for meta tags, RSS and aria labels.
// "$e^{i\pi} + 1 = 0$" -> "e^(iπ) + 1 = 0".
const SYMBOLS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η',
  theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ',
  sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ',
  Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', cdot: '·', times: '×',
  to: '→', in: '∈', subseteq: '⊆', approx: '≈', sum: 'Σ', int: '∫', partial: '∂', nabla: '∇',
};
export function mathPlain(s: string) {
  return s.replace(/\$([^$]+)\$/g, (_, tex: string) =>
    tex
      .replace(/\\([A-Za-z]+)/g, (m, name) => SYMBOLS[name] ?? (name.length > 1 ? name : m))
      .replace(/([\^_])\{([^{}]+)\}/g, (_m, op, body) => (op === '^' ? `^(${body})` : body))
      .replace(/_/g, '')
      .replace(/[{}\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

export interface Paper {
  key: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  published: boolean;
  abstract?: string;
  links: { label: string; href: string }[];
  bibtex: string;
}

// Reads content/papers.bib. Entries with a journal or booktitle count
// as publications; the rest are listed as preprints.
export function getPapers(): Paper[] {
  const src = fs.readFileSync('content/papers.bib', 'utf8');
  return parseBibtex(src)
    .map(({ key, fields: f, raw }) => {
      const arxiv = f.arxiv || (f.archiveprefix?.toLowerCase() === 'arxiv' ? f.eprint : undefined);
      const links = [
        f.pdf && { label: 'pdf', href: f.pdf },
        arxiv && { label: 'arXiv', href: `https://arxiv.org/abs/${arxiv}` },
        f.doi && { label: 'doi', href: `https://doi.org/${f.doi}` },
        f.code && { label: 'code', href: f.code },
        f.slides && { label: 'slides', href: f.slides },
        !f.doi && !arxiv && f.url && { label: 'link', href: f.url },
      ].filter(Boolean) as Paper['links'];
      const venue = f.journal || f.booktitle;
      return {
        key,
        title: f.title ?? key,
        authors: splitAuthors(f.author),
        year: Number(f.year) || 0,
        venue: latexToText(venue || f.note || (arxiv ? `arXiv:${arxiv}` : '')),
        published: Boolean(venue),
        abstract: f.abstract,
        links,
        bibtex: raw.replace(/^\s*(abstract|pdf|code|slides)\s*=.*\n?/gim, ''),
      };
    })
    .sort((a, b) => b.year - a.year);
}

// Minutes to read, at ~220 words a minute (math counts as a few words).
export function readingTime(body = '') {
  const words = body.replace(/\$\$[\s\S]*?\$\$/g, ' x x x x x ').replace(/[#*>`_:{}\[\]()-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// Notes with file type and size worked out at build time, newest first.
export async function getNotes() {
  const notes = await getCollection('notes');
  return notes
    .map(({ data: n }) => {
      const local = n.file.startsWith('/');
      const m = /\.([a-z0-9]{2,4})$/i.exec(n.file);
      let size = '';
      if (local) {
        try {
          const kb = fs.statSync(`public${n.file}`).size / 1024;
          size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`;
        } catch {
          console.warn(`[notes] missing file public${n.file} (from "${n.title}")`);
        }
      }
      return { ...n, local, kind: m ? m[1].toUpperCase() : 'LINK', size };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
export type Note = Awaited<ReturnType<typeof getNotes>>[number];

export async function getCourses() {
  return (await getCollection('teaching')).sort((a, b) => Number(a.id) - Number(b.id)).map((c) => c.data);
}
