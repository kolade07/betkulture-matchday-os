import { makeCollectionRoute } from "@/lib/server/routeFactory";
import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

const route = makeCollectionRoute("scorecard");

export const POST = route.POST;

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const matchId = url.searchParams.get("matchId");
    const status = url.searchParams.get("status");
    const items = await listWorkflowItems("scorecard", request, {
      matchId: matchId ?? undefined,
      status: status ?? undefined,
    });

    return ok(items);
  } catch (error) {
    return apiError(error);
  }
}
