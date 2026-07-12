import { syncContentRequestToHubSpotTicket } from "@/lib/services/hubspotSyncService";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import type { HubSpotProperties } from "@/lib/hubspot/types";

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    return ok(
      await syncContentRequestToHubSpotTicket(
        request,
        await readJson<HubSpotProperties>(request),
      ),
    );
  } catch (error) {
    return apiError(error);
  }
}
