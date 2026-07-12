import { syncOrganizationToHubSpotCompany } from "@/lib/services/hubspotSyncService";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);
    const payload = await readJson<{ organizationId: string; properties?: Record<string, string> }>(request);

    return ok(
      await syncOrganizationToHubSpotCompany(
        request,
        payload.organizationId,
        payload.properties,
      ),
    );
  } catch (error) {
    return apiError(error);
  }
}
