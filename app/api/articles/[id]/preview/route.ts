import { getArticleById } from "@/lib/db/articles";
import { getMatchById } from "@/lib/db/matches";
import { apiError, ok } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    const { id } = await context.params;
    const article = await getArticleById(request, decodeURIComponent(id));
    const match = await getMatchById(request, article.matchId);

    return ok({
      article,
      match,
      previewRoute: `/match/${encodeURIComponent(article.matchId)}`,
    });
  } catch (error) {
    return apiError(error);
  }
}
