import { patchRow, selectRows, upsertRow } from "@/lib/server/supabaseRest";
import {
  syncArticleApprovalTask,
  syncAssetApprovalTask,
  syncContentRequestToHubSpotTicket,
  syncMatchCampaignSummary,
  syncOrganizationToHubSpotCompany,
  syncPilotDealToHubSpot,
  syncUserToHubSpotContact,
} from "@/lib/services/hubspotSyncService";
import type { HubSpotProperties } from "@/lib/hubspot/types";

function getProperties(payload: Record<string, unknown>): HubSpotProperties {
  return payload.properties && typeof payload.properties === "object"
    ? (payload.properties as HubSpotProperties)
    : {};
}

export async function enqueueJob(
  request: Request,
  jobType: string,
  payload: Record<string, unknown>,
  organizationId?: string,
) {
  return upsertRow("background_jobs", request, {
    id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    job_type: jobType,
    organization_id: organizationId,
    payload,
    status: "pending",
  });
}

export async function processPendingJobs(request: Request, limit = 5) {
  const jobs = await selectRows<Record<string, unknown>>("background_jobs", request, {
    limit,
    status: "eq.pending",
  });
  const results: unknown[] = [];

  for (const job of jobs) {
    const jobId = String(job.id);
    const payload = (job.payload ?? {}) as Record<string, unknown>;

    await patchRow("background_jobs", request, jobId, {
      attempts: Number(job.attempts ?? 0) + 1,
      status: "running",
    });

    try {
      switch (job.job_type) {
        case "hubspot_sync_company":
          results.push(
            await syncOrganizationToHubSpotCompany(
              request,
              String(payload.organizationId),
              getProperties(payload),
            ),
          );
          break;
        case "hubspot_sync_contact":
          results.push(
            await syncUserToHubSpotContact(
              request,
              String(payload.userId),
              getProperties(payload),
            ),
          );
          break;
        case "hubspot_sync_deal":
          results.push(await syncPilotDealToHubSpot(request, payload as HubSpotProperties));
          break;
        case "hubspot_sync_ticket":
          results.push(
            await syncContentRequestToHubSpotTicket(request, payload as HubSpotProperties),
          );
          break;
        case "hubspot_sync_match_summary":
          results.push(await syncMatchCampaignSummary(request, String(payload.matchId)));
          break;
        case "hubspot_create_task":
          if (payload.articleId) {
            results.push(await syncArticleApprovalTask(request, String(payload.articleId)));
          } else if (payload.assetId) {
            results.push(await syncAssetApprovalTask(request, String(payload.assetId)));
          }
          break;
        default:
          results.push({ skipped: true, type: job.job_type });
      }

      await patchRow("background_jobs", request, jobId, {
        status: "completed",
      });
    } catch (error) {
      const attempts = Number(job.attempts ?? 0) + 1;
      const maxAttempts = Number(job.max_attempts ?? 3);

      await patchRow("background_jobs", request, jobId, {
        error_message: error instanceof Error ? error.message : "Unknown job error",
        status: attempts >= maxAttempts ? "failed" : "pending",
      });
    }
  }

  return {
    processed: jobs.length,
    results,
  };
}
