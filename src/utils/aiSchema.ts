import { z } from 'zod';

export const ActivitySchema = z.object({
  time: z.string(),
  title: z.string(),
  description: z.string(),
  type: z.enum(['attraction', 'dining', 'transport']),
  duration: z.string().optional(),
  icon: z.string().optional(),
  address: z.string().optional(),
  tips: z.string().optional(),
  locationUrl: z.string().optional(),
  status: z.enum(['pending', 'completed']).optional(),
  evidence: z.array(z.string()).optional(),
  userNotes: z.string().optional(),
});

export const DayPlanSchema = z.object({
  dayNumber: z.number(),
  date: z.string(),
  theme: z.string(),
  activities: z.array(ActivitySchema),
  comments: z.array(z.object({
    id: z.string(),
    author: z.string(),
    text: z.string(),
    timestamp: z.number(),
  })).optional(),
});

export const ItinerarySchema = z.object({
  destination: z.string(),
  duration: z.number(),
  title: z.string(),
  days: z.array(DayPlanSchema),
});

export const HydrateActivitySchema = z.object({
  description: z.string().optional(),
  address: z.string().optional(),
  tips: z.string().optional(),
  duration: z.string().optional(),
  icon: z.string().optional(),
  type: z.enum(['attraction', 'dining', 'transport']).optional(),
});

export const CountryInfoSchema = z.object({
  emoji: z.string(),
  countryCode: z.string(),
});

export const MissionReportSchema = z.object({
  tripTitle: z.string().optional(),
  summary: z.string().optional(),
  days: z.array(z.object({
    day: z.number().optional(),
    caption: z.string().optional(),
  })).optional(),
});

export function parseWithSchema<T>(
  text: string, 
  schema: z.ZodSchema<T>,
  fallback: T
): T {
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  try {
    const parsed = JSON.parse(cleaned);
    const result = schema.safeParse(parsed);
    if (result.success) {
      return result.data;
    }
    console.error('[AI Schema] Validation failed:', result.error.issues);
    return fallback;
  } catch (e) {
    console.error('[AI Schema] Parse failed:', e);
    return fallback;
  }
}
