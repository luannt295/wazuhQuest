import { z } from 'zod';

export const flagSubmissionSchema = z.object({
  sessionId: z.string().min(1),
  flag: z.string().regex(/^FLAG\{[a-zA-Z0-9_]+\}$/)
});
