import "server-only";

import { verifyHubSpotWebhookSignature } from "@/lib/server/hubspot";

export function verifyWebhook(request: Request, body: string) {
  return verifyHubSpotWebhookSignature({ body, request });
}
