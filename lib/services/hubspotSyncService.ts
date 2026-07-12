import "server-only";

import { createHubSpotSyncLog } from "@/lib/db/hubspotSyncLogs";
import { getArticleById } from "@/lib/db/articles";
import { getAssetsByMatchId, getMediaAssetById } from "@/lib/db/assets";
import { getMatchById } from "@/lib/db/matches";
import { getScorecardByMatchId } from "@/lib/db/scorecard";
import { getServerEnv } from "@/lib/env";
import {
  createNote,
  createOrUpdateCompany,
  createOrUpdateContact,
  createOrUpdateDeal,
  createOrUpdateTicket,
  createTask,
} from "@/lib/hubspot/client";
import { safeExternalIds } from "@/lib/hubspot/mapping";
import type { HubSpotProperties } from "@/lib/hubspot/types";

function syncEnabled() {
  return getServerEnv().HUBSPOT_SYNC_ENABLED === "true";
}

async function runSync<T>(
  request: Request,
  objectType: string,
  eventType: string,
  payload: Record<string, unknown>,
  task: () => Promise<T>,
) {
  if (!syncEnabled()) {
    await createHubSpotSyncLog(request, {
      direction: "outbound",
      eventType,
      objectType,
      payload,
      status: "skipped",
    });

    return { skipped: true };
  }

  try {
    const result = await task();
    await createHubSpotSyncLog(request, {
      direction: "outbound",
      eventType,
      objectType,
      payload,
      status: "synced",
    });

    return result;
  } catch (error) {
    await createHubSpotSyncLog(request, {
      direction: "outbound",
      errorMessage: error instanceof Error ? error.message : "Unknown HubSpot error",
      eventType,
      objectType,
      payload,
      status: "failed",
    });

    return { failed: true };
  }
}

export async function syncOrganizationToHubSpotCompany(
  request: Request,
  organizationId: string,
  properties: HubSpotProperties = {},
) {
  return runSync(request, "company", "sync_organization", { organizationId, properties }, () =>
    createOrUpdateCompany({
      id: organizationId,
      idProperty: safeExternalIds.organization,
      properties: {
        betkulture_org_id: organizationId,
        ...properties,
      },
    }),
  );
}

export async function syncUserToHubSpotContact(
  request: Request,
  userId: string,
  properties: HubSpotProperties = {},
) {
  return runSync(request, "contact", "sync_user", { userId, properties }, () =>
    createOrUpdateContact({
      id: userId,
      idProperty: "betkulture_user_id",
      properties: {
        betkulture_user_id: userId,
        ...properties,
      },
    }),
  );
}

export async function syncPilotDealToHubSpot(
  request: Request,
  dealInput: HubSpotProperties,
) {
  return runSync(request, "deal", "sync_pilot_deal", dealInput, () =>
    createOrUpdateDeal({ properties: dealInput }),
  );
}

export async function syncContentRequestToHubSpotTicket(
  request: Request,
  requestInput: HubSpotProperties,
) {
  return runSync(request, "ticket", "sync_content_request", requestInput, () =>
    createOrUpdateTicket({ properties: requestInput }),
  );
}

export async function syncMatchCampaignSummary(request: Request, matchId: string) {
  const match = await getMatchById(request, matchId);
  const assets = await getAssetsByMatchId(request, matchId);

  return runSync(request, "note", "sync_match_campaign_summary", { matchId }, () =>
    createNote({
      properties: {
        hs_note_body: `${match.homeTeam} vs ${match.awayTeam}: ${match.status}. Assets prepared: ${assets.length}.`,
      },
    }),
  );
}

export async function syncArticleApprovalTask(request: Request, articleId: string) {
  const article = await getArticleById(request, articleId);

  return runSync(request, "task", "sync_article_approval_task", { articleId }, () =>
    createTask({
      properties: {
        hs_task_body: `Approved article: ${article.title}`,
        hs_task_status: "NOT_STARTED",
        hs_task_subject: "Generate campaign assets for approved article",
      },
    }),
  );
}

export async function syncAssetApprovalTask(request: Request, assetId: string) {
  const asset = await getMediaAssetById(request, assetId);

  return runSync(request, "task", "sync_asset_approval_task", { assetId }, () =>
    createTask({
      properties: {
        hs_task_body: `Approved asset: ${asset.title} (${asset.channel}/${asset.format})`,
        hs_task_status: "NOT_STARTED",
        hs_task_subject: "Schedule approved asset",
      },
    }),
  );
}

export async function syncScorecardUpdateNote(request: Request, matchId: string) {
  const scorecard = await getScorecardByMatchId(request, matchId);

  return runSync(request, "note", "sync_scorecard_update_note", { matchId }, () =>
    createNote({
      properties: {
        hs_note_body: scorecard
          ? `${scorecard.headline}. What held: ${(scorecard.whatHeld ?? []).join("; ")}. What failed: ${(scorecard.whatFailed ?? []).join("; ")}. Learning: ${scorecard.learningNote ?? "Pending."}`
          : `Scorecard update pending for ${matchId}.`,
      },
    }),
  );
}
