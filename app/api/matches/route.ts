import { createMatch } from "@/lib/db/matches";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { getRouteForWorkflowStep } from "@/lib/routes";
import { apiError, created, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const data = await listWorkflowItems("matches", request, {
      status: url.searchParams.get("status") ?? undefined,
    });

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const payload = await readJson(request);
    const match = await createMatch(request, payload);
    await createWorkflowEvent(request, {
      eventType: "match_intake_saved",
      matchId: match.id,
      toStatus: "interpreting",
    });

    return created({
      ...match,
      matchId: match.id,
      nextRoute: getRouteForWorkflowStep("shepherd", match.id),
    });
  } catch (error) {
    return apiError(error);
  }
}
