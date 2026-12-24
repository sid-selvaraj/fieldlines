import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    status: z.enum(['Draft', 'In Progress', 'Published']),
    category: z.enum(['Project', 'Paper notes', 'Study notes']).default('Study notes'),
    abstract: z.string(),
    tags: z.array(z.string()),
  }),
});

const essays = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/essays' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    readTime: z.number(),
    type: z.enum(['essay', 'talk']).default('essay'),
    tags: z.array(z.string()),
  }),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    event: z.string(),
    eventUrl: z.string().optional(),
    location: z.string(),
    award: z.string().optional(),
    awardLevel: z.string().optional(),
    category: z.string().optional(),
    description: z.string(),
    tags: z.array(z.string()),
    heroImage: z.string().optional(),
    images: z.array(z.string()).optional(),
    pdfAttachment: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

const paperNotes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paper-notes' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    status: z.enum(['Draft', 'In Progress', 'Published']),
    category: z.string().optional(),
    abstract: z.string(),
    tags: z.array(z.string()),
  }),
});

const simulations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/simulations' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string().optional(),
    tags: z.array(z.string()),
  }),
});

export const collections = { research, essays, journal, paperNotes, simulations };
