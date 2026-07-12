import { listHubSpotSyncLogs } from "@/lib/db/hubspotSyncLogs";
import { apiError, ok, requireWriteAccess } from "@/lib/server/http";

export async function GET(request: Request) {
  try {
    requireWriteAccess(request);

    return ok(await listHubSpotSyncLogs(request));
  } catch (error) {
    return apiError(error);
  }
}
