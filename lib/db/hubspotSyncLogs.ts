import { hubspotSyncLogSchema } from "@/lib/schemas";
import { selectRows, upsertRow } from "@/lib/server/supabaseRest";
import type { HubSpotSyncLog } from "@/lib/types";

function rowToLog(row: Record<string, unknown>): HubSpotSyncLog {
  return {
    articleId: typeof row.article_id === "string" ? row.article_id : undefined,
    createdAt: String(row.created_at ?? ""),
    direction: row.direction as HubSpotSyncLog["direction"],
    errorMessage: typeof row.error_message === "string" ? row.error_message : undefined,
    eventType: String(row.event_type ?? ""),
    externalId: typeof row.external_id === "string" ? row.external_id : undefined,
    id: String(row.id ?? ""),
    matchId: typeof row.match_id === "string" ? row.match_id : undefined,
    mediaAssetId: typeof row.media_asset_id === "string" ? row.media_asset_id : undefined,
    objectType: String(row.object_type ?? ""),
    organizationId: typeof row.organization_id === "string" ? row.organization_id : undefined,
    payload:
      row.payload && typeof row.payload === "object"
        ? (row.payload as Record<string, unknown>)
        : {},
    status: row.status as HubSpotSyncLog["status"],
    updatedAt: String(row.updated_at ?? ""),
  };
}

export async function createHubSpotSyncLog(request: Request, input: unknown) {
  const parsed = hubspotSyncLogSchema.parse(input);
  const now = new Date().toISOString();
  const row = await upsertRow<Record<string, unknown>>("hubspot_sync_logs", request, {
    article_id: parsed.articleId,
    direction: parsed.direction,
    error_message: parsed.errorMessage,
    event_type: parsed.eventType,
    external_id: parsed.externalId,
    id: `hubspot-log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    match_id: parsed.matchId,
    media_asset_id: parsed.mediaAssetId,
    object_type: parsed.objectType,
    organization_id: parsed.organizationId,
    payload: parsed.payload,
    status: parsed.status,
    updated_at: now,
  });

  return rowToLog(row);
}

export async function listHubSpotSyncLogs(request: Request) {
  const rows = await selectRows<Record<string, unknown>>("hubspot_sync_logs", request);

  return rows.map(rowToLog);
}
