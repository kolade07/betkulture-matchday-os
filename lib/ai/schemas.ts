import { z } from "zod";

export const automationResponseSchema = z.object({
  ok: z.boolean(),
  error: z.string().optional(),
  result: z.unknown().optional(),
});

export function validateAutomationResult<T>(value: T) {
  if (value === undefined || value === null) {
    throw new Error("Automation returned no result.");
  }

  return value;
}
