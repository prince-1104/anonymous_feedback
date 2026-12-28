import { z } from 'zod';

export const MAX_MESSAGE_WORDS = 5000;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const messageSchema = z.object({
  content: z
    .string()
    .min(10, { message: 'Content must be at least 10 characters.' })
    .refine((value) => countWords(value) <= MAX_MESSAGE_WORDS, {
      message: `Content must not be longer than ${MAX_MESSAGE_WORDS} words.`,
    }),
});

export type MessageInput = z.infer<typeof messageSchema>;
