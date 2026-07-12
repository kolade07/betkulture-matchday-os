import { makeCollectionRoute } from "@/lib/server/routeFactory";
import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

const route = makeCollectionRoute("assets");

export const POST = route.POST;

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const [assets, matches, articles] = await Promise.all([
      listWorkflowItems("assets", request, {
        articleId: url.searchParams.get("articleId") ?? undefined,
        matchId: url.searchParams.get("matchId") ?? undefined,
        status: url.searchParams.get("status") ?? undefined,
      }),
      listWorkflowItems("matches", request),
      listWorkflowItems("articles", request),
    ]);
    const channel = url.searchParams.get("channel");
    const format = url.searchParams.get("format");
    const sourceType = url.searchParams.get("sourceType");
    const search = url.searchParams.get("search")?.toLowerCase();

    const data = assets.filter((asset) => {
      const match = matches.find((item) => item.id === asset.matchId);
      const article = articles.find((item) => item.id === asset.sourceArticleId);
      const fixture = match ? `${match.homeTeam} vs ${match.awayTeam}` : "";
      const searchable = [asset.title, fixture, asset.channel, asset.format]
        .join(" ")
        .toLowerCase();

      return (
        (!channel || asset.channel === channel) &&
        (!format || asset.format === format) &&
        (!sourceType || article?.type === sourceType) &&
        (!search || searchable.includes(search))
      );
    });

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}
