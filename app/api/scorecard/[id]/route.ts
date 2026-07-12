import { getScorecardByMatchId } from "@/lib/db/scorecard";
import { apiError, ok } from "@/lib/server/http";
import { makeItemRoute } from "@/lib/server/routeFactory";

const route = makeItemRoute("scorecard");

export const DELETE = route.DELETE;
export const PATCH = route.PATCH;

type RouteParams = Promise<{
  id: string;
}>;

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const response = await route.GET(request, context);

    if (response.status !== 404) {
      return response;
    }

    const { id } = await context.params;
    const scorecard = await getScorecardByMatchId(request, decodeURIComponent(id));

    return ok(scorecard ?? null);
  } catch (error) {
    return apiError(error);
  }
}
