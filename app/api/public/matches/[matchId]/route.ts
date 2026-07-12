import { getMatchById } from "@/lib/db/matches";
import { ApiError, apiError, ok } from "@/lib/server/http";

type RouteParams = Promise<{
  matchId: string;
}>;

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const { matchId } = await context.params;
    const match = await getMatchById(request, decodeURIComponent(matchId));

    if (!["scheduled", "published", "reviewed"].includes(match.status)) {
      throw new ApiError(404, "Public match not found.");
    }

    return ok(match);
  } catch (error) {
    return apiError(error);
  }
}
