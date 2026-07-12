import type { z } from "zod";
import { ValidationError } from "@/lib/api/errors";

export async function validateBody<Schema extends z.ZodType>(
  schema: Schema,
  request: Request,
): Promise<z.infer<Schema>> {
  let json: unknown;

  try {
    json = await request.json();
  } catch {
    throw new ValidationError("Request body must be valid JSON.");
  }

  const result = schema.safeParse(json);

  if (!result.success) {
    throw new ValidationError("Request validation failed.", result.error.flatten());
  }

  return result.data;
}
