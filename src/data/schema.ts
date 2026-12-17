import { z } from 'zod';

export const pageSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  content: z.string(),
});

export const siteSchema = z.object({
  description: z.string().min(1),
  themes: z.array(z.object({
    id: z.number().int().min(1).max(5),
    name: z.string().min(1),
    bg: z.string().regex(/^#[\da-f]{3,8}$/i),
    green: z.string().regex(/^#[\da-f]{3,8}$/i),
    yellow: z.string().regex(/^#[\da-f]{3,8}$/i),
    text: z.string().regex(/^#[\da-f]{3,8}$/i),
  })).length(5),
});

export const chartSchema = z.object({
  models: z.object({ label: z.string(), items: z.array(z.object({ label: z.string(), value: z.number() })) }),
  work: z.object({ label: z.string(), items: z.array(z.object({ label: z.string(), value: z.number(), display: z.string() })) }),
  signals: z.object({ label: z.string(), items: z.array(z.object({ label: z.string(), value: z.number() })) }),
});

export type PageData = z.infer<typeof pageSchema>;
