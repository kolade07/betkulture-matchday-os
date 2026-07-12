import { workflowEventSchema } from "@/lib/schemas";
import { upsertRow } from "@/lib/server/supabaseRest";
import type { WorkflowEvent } from "@/lib/types";

export async function createWorkflowEvent(request: Request, input: unknown) {
  const parsed = workflowEventSchema.parse(input);
  const event: WorkflowEvent = {
    actorUserId: parsed.actorUserId,
    articleId: parsed.articleId,
    createdAt: new Date().toISOString(),
    eventType: parsed.eventType,
    fromStatus: parsed.fromStatus,
    id: `workflow-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    matchId: parsed.matchId,
    mediaAssetId: parsed.mediaAssetId,
    metadata: parsed.metadata,
    organizationId: parsed.organizationId,
    toStatus: parsed.toStatus,
  };

  await upsertRow("workflow_events", request, {
    actor_user_id: event.actorUserId,
    article_id: event.articleId,
    created_at: event.createdAt,
    event_type: event.eventType,
    from_status: event.fromStatus,
    id: event.id,
    match_id: event.matchId,
    media_asset_id: event.mediaAssetId,
    metadata: event.metadata,
    organization_id: event.organizationId,
    to_status: event.toStatus,
  });

  return event;
}
