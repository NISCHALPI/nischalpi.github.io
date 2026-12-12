import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import YAML from 'yaml';

// A YAML file holding a list of entries; each gets an id from its position
// (so the page keeps the file's order). An entry's own `id` field is kept as `key`.
const yamlList = (path: string) =>
  file(path, {
    parser: (text) =>
      ((YAML.parse(text) as Record<string, unknown>[] | null) ?? []).map(({ id, ...e }, i) => ({
        ...e,
        ...(id === undefined ? {} : { key: String(id) }),
        id: String(i),
      })),
  });

const blog = defineCollection({
  // File name 2025-06-01-my-post.md becomes the URL /blog/my-post/
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './content/posts',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const url = z.string().optional();

const talks = defineCollection({
  loader: yamlList('content/talks.yaml'),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    date: z.coerce.date(),
    location: z.string().optional(),
    slides: url,
    video: url,
    url,
  }),
});

const teaching = defineCollection({
  loader: yamlList('content/courses.yaml'),
  schema: z.object({
    key: z.string().regex(/^[a-z0-9-]+$/, 'use lowercase letters, digits and dashes, e.g. math151-fall25'),
    current: z.boolean().default(false),
    course: z.string(),
    code: z.string().optional(),
    role: z.string(),
    term: z.string(),
    institution: z.string().optional(),
    url,
    description: z.string().optional(),
    schedule: z.string().optional(),
    location: z.string().optional(),
    office_hours: z.string().optional(),
    syllabus: url,
    reviews: z.array(z.object({ quote: z.string(), source: z.string().optional() })).default([]),
  }),
});

const notes = defineCollection({
  loader: yamlList('content/notes.yaml'),
  schema: z.object({
    title: z.string(),
    file: z.string(),
    date: z.coerce.date(),
    course: z.string().optional(),
    topic: z.string().optional(),
    description: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: yamlList('content/projects.yaml'),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    repo: url,
    demo: url,
    year: z.number().optional(),
  }),
});

const books = defineCollection({
  loader: yamlList('content/books.yaml'),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    topic: z.string(),
    level: z.enum(['intro', 'undergrad', 'grad']),
    rating: z.number().int().min(1).max(5).optional(),
    note: z.string().optional(),
    url,
    free: z.boolean().default(false),
  }),
});

export const collections = { blog, talks, teaching, projects, notes, books };
