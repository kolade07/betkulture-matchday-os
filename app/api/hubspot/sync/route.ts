import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import {
  logHubSpotSyncEvent,
  upsertHubSpotObject,
  type HubSpotObjectType,
  type HubSpotProperties,
} from "@/lib/server/hubspot";
import { upsertRow } from "@/lib/server/supabaseRest";

export const runtime = "nodejs";

type HubSpotSyncRequest = {
  action: "sync_company" | "sync_contact" | "create_task";
  appEntityId?: string;
  appEntityType?: string;
  crmAccountId?: string;
  hubspotObjectId?: string;
  properties: HubSpotProperties;
};

function getObjectType(action: HubSpotSyncRequest["action"]): HubSpotObjectType {
  if (action === "sync_company") {
    return "companies";
  }

  if (action === "sync_contact") {
    return "contacts";
  }

  return "tasks";
}

function getEventType(action: HubSpotSyncRequest["action"]) {
  return `hubspot.${action}`;
}

async function syncCrmAccount({
  hubspotCompanyId,
  payload,
  request,
}: {
  hubspotCompanyId: string;
  payload: HubSpotSyncRequest;
  request: Request;
}) {
  if (payload.action !== "sync_company" || !payload.crmAccountId) {
    return;
  }

  await upsertRow("crm_accounts", request, {
    hubspot_company_id: hubspotCompanyId,
    id: payload.crmAccountId,
    lifecycle_stage:
      typeof payload.properties.lifecyclestage === "string"
        ? payload.properties.lifecyclestage
        : undefined,
    name:
      typeof payload.properties.name === "string"
        ? payload.properties.name
        : "Client account",
    notes:
      typeof payload.properties.notes === "string"
        ? payload.properties.notes
        : undefined,
    owner:
      typeof payload.properties.owner === "string"
        ? payload.properties.owner
        : undefined,
  });

  await upsertRow("crm_links", request, {
    app_entity_id: payload.crmAccountId,
    app_entity_type: "crm_account",
    hubspot_object_id: hubspotCompanyId,
    hubspot_object_type: "company",
    id: `${payload.crmAccountId}-hubspot-company-${hubspotCompanyId}`,
  });
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const payload = await readJson<HubSpotSyncRequest>(request);
    const objectType = getObjectType(payload.action);
    const result = await upsertHubSpotObject({
      hubspotObjectId: payload.hubspotObjectId,
      objectType,
      properties: payload.properties,
    });

    await syncCrmAccount({
      hubspotCompanyId: result.id,
      payload,
      request,
    });

    await logHubSpotSyncEvent({
      appEntityId: payload.appEntityId ?? payload.crmAccountId,
      appEntityType: payload.appEntityType ?? (payload.crmAccountId ? "crm_account" : undefined),
      direction: "outbound",
      eventType: getEventType(payload.action),
      hubspotObjectId: result.id,
      hubspotObjectType: objectType,
      payload,
      request,
      status: "synced",
    });

    return ok({
      hubspotObjectId: result.id,
      hubspotObjectType: objectType,
      synced: true,
    });
  } catch (error) {
    return apiError(error);
  }
}
