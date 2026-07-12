import { syncMatchCampaignSummary } from "@/lib/services/hubspotSyncService";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);
    const payload = await readJson<{ matchId: string }>(request);

    return ok(await syncMatchCampaignSummary(request, payload.matchId));
  } catch (error) {
    return apiError(error);
  }
}
