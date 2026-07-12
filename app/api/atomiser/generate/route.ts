import { getArticleById } from "@/lib/db/articles";
import { generateOutputsForArticle } from "@/lib/services/atomiserService";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const payload = await readJson<{ articleId: string }>(request);
    const article = await getArticleById(request, payload.articleId);

    if (article.status !== "approved") {
      return ok({
        error: "Only approved articles can be atomised.",
        outputs: [],
      });
    }

    return ok({
      article,
      outputs: generateOutputsForArticle(article),
    });
  } catch (error) {
    return apiError(error);
  }
}
