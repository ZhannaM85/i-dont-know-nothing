import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    // The single source of truth for the "about X" pattern. Every rendered
    // title is derived as `about ${topic}` — there is deliberately no
    // separate `title` field, to avoid a title drifting from the pattern.
    topic: z.string(),

    description: z.string().max(160),

    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),

    tags: z.array(z.string()).default([]),

    // Draft articles are excluded from listings/sitemap/RSS but remain
    // reachable in `npm run dev` for local preview.
    draft: z.boolean().default(false),

    coverImage: z.string().optional(),
    coverImageAlt: z.string().optional(),
  }),
});

export const collections = { articles };
