import { createArticleVersion, getArticleById } from "@/lib/db/articles";
import { apiError, created, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);
    const { id } = await context.params;
    const article = await getArticleById(request, decodeURIComponent(id));
    const version = await createArticleVersion(request, article.id, article);

    return created(version);
  } catch (error) {
    return apiError(error);
  }
}
