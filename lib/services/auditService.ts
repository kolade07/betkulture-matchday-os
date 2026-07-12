import { createAuditLog } from "@/lib/db/audit";

const sensitiveKeys = ["token", "secret", "password", "authorization", "api_key"];

function scrub(value: unknown): unknown {
  if (!value || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(scrub);
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
      key,
      sensitiveKeys.some((sensitiveKey) => key.toLowerCase().includes(sensitiveKey))
        ? "[redacted]"
        : scrub(entry),
    ]),
  );
}

export async function logAuditAction(request: Request, input: Record<string, unknown>) {
  return createAuditLog(request, {
    ...input,
    afterState: scrub(input.afterState),
    beforeState: scrub(input.beforeState),
    metadata: scrub(input.metadata ?? {}),
  });
}
