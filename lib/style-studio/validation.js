import { z } from 'zod';
import { FIELDS, MAX_FIELD } from './card.js';

const card = z.object(Object.fromEntries(FIELDS.map((f) => [f, z.string().max(MAX_FIELD).default('')])));
const name = z.string().trim().min(1).max(80);

const frame = z.string().max(200000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/);
export const analyzeSchema = z.object({ frames: z.array(frame).min(3).max(12), duration: z.number().positive().max(3600) });
export const cardSchema = z.object({ name, clips: z.array(card).min(3).max(5) });
export const updateSchema = z
  .object({ name: name.optional(), card: card.optional() })
  .refine((v) => v.name || v.card, 'Nothing to update');
