import { processPendingJobs } from "@/lib/services/jobQueueService";
import { ApiError, apiError, ok } from "@/lib/server/http";

function requireCronAccess(request: Request) {
  const configuredSecret = process.env.CRON_SECRET;

  if (!configuredSecret && process.env.NODE_ENV !== "production") {
    return;
  }

  const providedSecret =
    request.headers.get("x-cron-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (configuredSecret && providedSecret === configuredSecret) {
    return;
  }

  throw new ApiError(401, "Missing CRON authorization.");
}

export async function POST(request: Request) {
  try {
    requireCronAccess(request);

    return ok(await processPendingJobs(request));
  } catch (error) {
    return apiError(error);
  }
}
