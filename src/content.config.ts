import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './content/news',
  }),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string().optional(),
    excerpt: z.string().optional(),
    date: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    universe: z.string(),
    fiction: z.literal(true),
    aiGenerated: z.literal(true),
    editorialVersion: z.number().optional(),
    eventId: z.string(),
    divergence: z.string().optional(),
    author: z.string().default('Elsewhere Editorial Desk'),
    image: z.string().optional(),
    audio: z.string().optional(),
    video: z.string().optional(),
    fictionalEntities: z.array(z.string()).optional(),
    sources: z.array(z.object({
      publisher: z.string(),
      url: z.string().url(),
    })),
  }),
});

export const collections = { news };
