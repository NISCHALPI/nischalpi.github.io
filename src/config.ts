// Reads content/profile.yaml and checks it. Edit that file, not this one.
import fs from 'node:fs';
import YAML from 'yaml';
import { z } from 'astro/zod';

const text = z.string().default('');
const schema = z.object({
  url: z.url(),
  name: z.string(),
  tagline: text,
  title: z.string().optional(),
  description: text,
  bio: text,
  about: text,
  photo: text,
  cv: text,
  email: text,
  links: z.record(z.string(), z.string().nullable()).default({}),
  interests: z.record(z.string(), z.array(z.string())).default({}),
  sections: z
    .object({
      blog: z.boolean().default(true),
      research: z.boolean().default(true),
      teaching: z.boolean().default(true),
      notes: z.boolean().default(true),
      projects: z.boolean().default(true),
    })
    .prefault({}),
  comments: z
    .object({ repo: text, repo_id: z.string().nullable().default(''), category: text, category_id: z.string().nullable().default('') })
    .prefault({}),
  analytics: z.object({ goatcounter: z.string().nullable().default('') }).prefault({}),
});

const parsed = schema.safeParse(YAML.parse(fs.readFileSync('content/profile.yaml', 'utf8')));
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(file)'}: ${i.message}`).join('\n');
  throw new Error(`content/profile.yaml has a problem:\n${issues}`);
}
const p = parsed.data;

export const SITE = {
  ...p,
  title: p.title || p.name,
  url: p.url.replace(/\/$/, ''),
  links: Object.fromEntries(Object.entries(p.links).filter(([, v]) => v)) as Record<string, string>,
};

export const NAV = [
  { href: '/blog/', label: 'blog', on: p.sections.blog },
  { href: '/research/', label: 'research', on: p.sections.research },
  { href: '/teaching/', label: 'teaching', on: p.sections.teaching },
  { href: '/notes/', label: 'notes', on: p.sections.notes },
  { href: '/projects/', label: 'projects', on: p.sections.projects },
  { href: '/about/', label: 'about', on: true },
].filter((n) => n.on);

export const GISCUS = {
  repo: p.comments.repo,
  repoId: p.comments.repo_id ?? '',
  category: p.comments.category,
  categoryId: p.comments.category_id ?? '',
};

export const ANALYTICS = { goatcounter: p.analytics.goatcounter ?? '' };
