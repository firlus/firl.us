import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const countryCode = z.string().regex(/^[A-Z]{2}$/, 'Two capital letters, e.g. MD');

const postBase = z.object({
  title: z.string(),
  date: z.coerce.date(),
  summary: z.string(),
  draft: z.boolean().default(false),
  /** false: not in the blog feed, only on the page of its country (or by direct link) */
  feed: z.boolean().default(true),
  /** ISO code or a list of them, e.g. MD or [MD, RO]: shows the post on these countries' pages of the map */
  country: z
    .union([countryCode.transform((code) => [code]), z.array(countryCode).min(1)])
    .optional(),
  category: z.enum(['report', 'tip']).optional(),
});

// Entry ids are "<lang>/<slug>". The same slug in both folders is a translation pair.
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '{de,en}/*.md' }),
  schema: z
    .discriminatedUnion('type', [
      postBase.extend({ type: z.literal('article') }),
      postBase.extend({ type: z.literal('link'), url: z.url(), source: z.string() }),
    ])
    .refine((post) => !post.country === !post.category, {
      message: '`country` and `category` belong together: set both or neither',
    }),
});

const station = z.object({
  title: z.string(),
  organisation: z.string(),
  location: z.string().optional(),
  from: z.coerce.string().optional(), // leave out to show no dates
  to: z.coerce.string().optional(), // leave out for "today"
  description: z.string().optional(),
  points: z.array(z.string()).default([]),
});

const cv = defineCollection({
  loader: glob({ base: './src/content/cv', pattern: '{de,en}.yaml' }),
  schema: z.object({
    intro: z.string().optional(),
    experience: z.array(station).default([]),
    education: z.array(station).default([]),
    volunteering: z.array(station).default([]),
    skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })).default([]),
  }),
});

const about = defineCollection({
  loader: glob({ base: './src/content/about', pattern: '{de,en}.md' }),
  schema: z.object({ title: z.string() }),
});

const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '{de,en}/*.md' }),
  schema: z.object({ title: z.string() }),
});

export const collections = { blog, cv, about, legal };
