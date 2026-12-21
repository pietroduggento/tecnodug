import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Ogni articolo è un file Markdown in src/content/articoli/<slug>.md
// generato automaticamente dalla pipeline (scripts/genera-articoli.mjs).
const articoli = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articoli" }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    youtubeId: z.string(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    summary: z.array(z.string()).default([]), // riassunto schematico
    keySteps: z.array(z.string()).default([]), // passaggi chiave
    draft: z.boolean().default(false),
  }),
});

export const collections = { articoli };
