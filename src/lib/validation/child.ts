import { z } from "zod";

export const createChildProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(60),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
});

export const achievementShareSchema = z.object({
  achievementId: z.string().cuid(),
  recipientId: z.string().cuid(),
});
