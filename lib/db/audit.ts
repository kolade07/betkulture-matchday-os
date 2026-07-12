import { auditLogSchema } from "@/lib/schemas";
import { upsertRow } from "@/lib/server/supabaseRest";
import type { AuditLog } from "@/lib/types";

export async function createAuditLog(request: Request, input: unknown) {
  const parsed = auditLogSchema.parse(input);
  const auditLog: AuditLog = {
    action: parsed.action,
    actorUserId: parsed.actorUserId,
    afterState: parsed.afterState,
    beforeState: parsed.beforeState,
    createdAt: new Date().toISOString(),
    entityId: parsed.entityId,
    entityType: parsed.entityType,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    metadata: parsed.metadata,
    organizationId: parsed.organizationId,
  };

  await upsertRow("audit_logs", request, {
    action: auditLog.action,
    actor_user_id: auditLog.actorUserId,
    after_state: auditLog.afterState,
    before_state: auditLog.beforeState,
    created_at: auditLog.createdAt,
    entity_id: auditLog.entityId,
    entity_type: auditLog.entityType,
    id: auditLog.id,
    metadata: auditLog.metadata,
    organization_id: auditLog.organizationId,
  });

  return auditLog;
}
