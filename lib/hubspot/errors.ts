import { HubSpotSyncError } from "@/lib/api/errors";

export class HubSpotClientError extends HubSpotSyncError {
  retryAfterMs?: number;

  constructor(message: string, details?: unknown, retryAfterMs?: number) {
    super(message, details);
    this.retryAfterMs = retryAfterMs;
  }
}
