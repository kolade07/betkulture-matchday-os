import { createHmac, timingSafeEqual } from "crypto";
import { getBackendEnv } from "@/lib/server/env";
import { ApiError } from "@/lib/server/http";
import { upsertRow } from "@/lib/server/supabaseRest";

export type HubSpotObjectType = "companies" | "contacts" | "tasks";

export type HubSpotProperties = Record<string, string | number | undefined>;

function getHubSpotToken() {
  const token = getBackendEnv().hubspotPrivateAppToken;

  if (!token) {
    throw new ApiError(500, "Missing HUBSPOT_PRIVATE_APP_TOKEN.");
  }

  return token;
}

async function hubspotRequest<T>({
  body,
  method,
  path,
}: {
  body?: unknown;
  method: "POST" | "PATCH";
  path: string;
}) {
  const response = await fetch(`https://api.hubapi.com${path}`, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      authorization: `Bearer ${getHubSpotToken()}`,
      "content-type": "application/json",
    },
    method,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await response.text());
  }

  return response.json() as Promise<T>;
}

export async function upsertHubSpotObject({
  hubspotObjectId,
  objectType,
  properties,
}: {
  hubspotObjectId?: string;
  objectType: HubSpotObjectType;
  properties: HubSpotProperties;
}) {
  const body = { properties };

  if (hubspotObjectId) {
    return hubspotRequest<{ id: string }>({
      body,
      method: "PATCH",
      path: `/crm/v3/objects/${objectType}/${hubspotObjectId}`,
    });
  }

  return hubspotRequest<{ id: string }>({
    body,
    method: "POST",
    path: `/crm/v3/objects/${objectType}`,
  });
}

export async function logHubSpotSyncEvent({
  appEntityId,
  appEntityType,
  direction,
  error,
  eventType,
  hubspotObjectId,
  hubspotObjectType,
  payload,
  request,
  status,
}: {
  appEntityId?: string;
  appEntityType?: string;
  direction: "outbound" | "inbound";
  error?: string;
  eventType: string;
  hubspotObjectId?: string;
  hubspotObjectType?: string;
  payload: unknown;
  request: Request;
  status: "pending" | "synced" | "failed" | "ignored";
}) {
  await upsertRow("hubspot_sync_logs", request, {
    article_id: appEntityType === "article" ? appEntityId : undefined,
    direction,
    error_message: error,
    event_type: eventType,
    external_id: hubspotObjectId ? `${hubspotObjectType}-${hubspotObjectId}` : undefined,
    id: crypto.randomUUID(),
    match_id: appEntityType === "match" ? appEntityId : undefined,
    media_asset_id: appEntityType === "asset" ? appEntityId : undefined,
    object_type: hubspotObjectType ?? "unknown",
    organization_id: appEntityType === "organization" || appEntityType === "crm_account" ? appEntityId : undefined,
    payload,
    status,
  });
}

export function verifyHubSpotWebhookSignature({
  body,
  request,
}: {
  body: string;
  request: Request;
}) {
  const secret = getBackendEnv().hubspotWebhookSecret;

  if (!secret) {
    return false;
  }

  const timestamp = request.headers.get("x-hubspot-request-timestamp");
  const signature = request.headers.get("x-hubspot-signature-v3");

  if (!timestamp || !signature) {
    return false;
  }

  const timestampAge = Math.abs(Date.now() - Number(timestamp));

  if (!Number.isFinite(timestampAge) || timestampAge > 300000) {
    return false;
  }

  const source = `${request.method}${request.url}${body}${timestamp}`;
  const digest = createHmac("sha256", secret).update(source).digest("base64");
  const digestBuffer = Buffer.from(digest);
  const signatureBuffer = Buffer.from(signature);

  if (digestBuffer.length !== signatureBuffer.length) {
    return false;
  }

  return timingSafeEqual(digestBuffer, signatureBuffer);
}
