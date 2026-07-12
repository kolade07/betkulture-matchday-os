import { apiError, ok } from "@/lib/server/http";
import {
  logHubSpotSyncEvent,
  verifyHubSpotWebhookSignature,
} from "@/lib/server/hubspot";

export const runtime = "nodejs";

type HubSpotWebhookEvent = {
  appId?: number;
  eventId?: number;
  eventType?: string;
  objectId?: number;
  objectType?: string;
  portalId?: number;
  propertyName?: string;
  propertyValue?: string;
  subscriptionId?: number;
};

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const verified = verifyHubSpotWebhookSignature({ body, request });

    if (!verified && process.env.NODE_ENV === "production") {
      return ok({ ignored: true, reason: "invalid_signature" }, { status: 401 });
    }

    const events = JSON.parse(body || "[]") as HubSpotWebhookEvent[];
    const eventList = Array.isArray(events) ? events : [events];

    await logHubSpotSyncEvent({
      direction: "inbound",
      eventType: "hubspot.webhook",
      hubspotObjectId: eventList[0]?.objectId ? String(eventList[0].objectId) : undefined,
      hubspotObjectType: eventList[0]?.objectType,
      payload: eventList,
      request,
      status: verified ? "synced" : "ignored",
    });

    return ok({
      accepted: true,
      events: eventList.length,
      verified,
    });
  } catch (error) {
    return apiError(error);
  }
}
