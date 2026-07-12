import "server-only";

import { getServerEnv } from "@/lib/env";
import { HubSpotClientError } from "@/lib/hubspot/errors";
import type {
  HubSpotAssociationTarget,
  HubSpotObjectInput,
  HubSpotObjectType,
} from "@/lib/hubspot/types";

function getToken() {
  const token = getServerEnv().HUBSPOT_PRIVATE_APP_TOKEN;

  if (!token) {
    throw new HubSpotClientError("Missing HUBSPOT_PRIVATE_APP_TOKEN.");
  }

  return token;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function hubspotRequest<T>(
  method: "GET" | "POST" | "PATCH" | "PUT",
  path: string,
  body?: unknown,
  attempt = 0,
): Promise<T> {
  const response = await fetch(`https://api.hubapi.com${path}`, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      authorization: `Bearer ${getToken()}`,
      "content-type": "application/json",
    },
    method,
  });

  if (response.ok) {
    return response.json() as Promise<T>;
  }

  const retryAfterMs = Number(response.headers.get("retry-after") ?? 0) * 1000;

  if ((response.status === 429 || response.status >= 500) && attempt < 2) {
    await wait(retryAfterMs || 400 * (attempt + 1));

    return hubspotRequest<T>(method, path, body, attempt + 1);
  }

  throw new HubSpotClientError(
    "HubSpot API request failed.",
    { body: await response.text(), status: response.status },
    retryAfterMs,
  );
}

async function createOrUpdateObject(
  objectType: HubSpotObjectType,
  input: HubSpotObjectInput,
) {
  if (input.id && !input.idProperty) {
    return hubspotRequest<{ id: string }>(
      "PATCH",
      `/crm/v3/objects/${objectType}/${input.id}`,
      { properties: input.properties },
    );
  }

  if (input.id && input.idProperty) {
    return hubspotRequest<{ id: string }>(
      "POST",
      `/crm/v3/objects/${objectType}/batch/upsert`,
      {
        idProperty: input.idProperty,
        inputs: [{ id: input.id, properties: input.properties }],
      },
    );
  }

  return hubspotRequest<{ id: string }>("POST", `/crm/v3/objects/${objectType}`, {
    properties: input.properties,
  });
}

export const createOrUpdateCompany = (input: HubSpotObjectInput) =>
  createOrUpdateObject("companies", input);

export const createOrUpdateContact = (input: HubSpotObjectInput) =>
  createOrUpdateObject("contacts", input);

export const createOrUpdateDeal = (input: HubSpotObjectInput) =>
  createOrUpdateObject("deals", input);

export const createOrUpdateTicket = (input: HubSpotObjectInput) =>
  createOrUpdateObject("tickets", input);

export const createNote = (input: HubSpotObjectInput) =>
  createOrUpdateObject("notes", input);

export const createTask = (input: HubSpotObjectInput) =>
  createOrUpdateObject("tasks", input);

export async function associateRecords(
  from: HubSpotAssociationTarget,
  to: HubSpotAssociationTarget,
  associationType: string,
) {
  return hubspotRequest(
    "PUT",
    `/crm/v4/objects/${from.type}/${from.id}/associations/default/${to.type}/${to.id}`,
    { associationType },
  );
}

export async function batchUpsertObjects(
  objectType: HubSpotObjectType,
  inputs: HubSpotObjectInput[],
) {
  return hubspotRequest("POST", `/crm/v3/objects/${objectType}/batch/upsert`, {
    inputs,
  });
}

export function handleHubSpotRateLimit(error: unknown) {
  return error instanceof HubSpotClientError && Boolean(error.retryAfterMs);
}
