import { getAssetsByMatchId } from "@/lib/db/assets";
import { getArticlesByMatchId } from "@/lib/db/articles";
import { getMatchById } from "@/lib/db/matches";
import { getScorecardByMatchId } from "@/lib/db/scorecard";
import { getShepherdByMatchId } from "@/lib/db/shepherd";
import { ApiError, apiError, ok } from "@/lib/server/http";

type RouteParams = Promise<{
  matchId: string;
}>;

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const { matchId } = await context.params;
    const id = decodeURIComponent(matchId);
    const [match, articles, assets, scorecard, shepherd] = await Promise.all([
      getMatchById(request, id),
      getArticlesByMatchId(request, id),
      getAssetsByMatchId(request, id),
      getScorecardByMatchId(request, id),
      getShepherdByMatchId(request, id),
    ]);

    if (!["scheduled", "published", "reviewed"].includes(match.status)) {
      throw new ApiError(404, "Public match not found.");
    }

    const publishedArticles = articles.filter((article) => article.status === "published");

    return ok({
      atg: publishedArticles.find((article) => article.type === "ATG") ?? null,
      btg: publishedArticles.find((article) => article.type === "BTG") ?? null,
      match,
      relatedAssets: assets.filter((asset) => asset.status === "published"),
      responsibleNote: match.responsibleWording,
      scorecard: scorecard?.status === "published" ? scorecard : null,
      shepherdAngles: shepherd
        ? {
            summary: shepherd.responsibleAngleSummary,
            takeaways: shepherd.editorialTakeaways.slice(0, 3),
          }
        : null,
      tabs: ["BTG", "ATG"],
    });
  } catch (error) {
    return apiError(error);
  }
}
