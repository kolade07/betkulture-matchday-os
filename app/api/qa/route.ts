import { createQaReview, listQaReviews } from "@/lib/db/qa";
import { apiError, created, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const contentType = url.searchParams.get("contentType") ?? undefined;
    const contentId = url.searchParams.get("contentId") ?? undefined;

    if (contentType || contentId) {
      return ok(await listQaReviews(request, { contentId, contentType }));
    }

    const [reviews, articles, assets] = await Promise.all([
      listQaReviews(request),
      listWorkflowItems("articles", request, { status: "in_review" }),
      listWorkflowItems("assets", request, { status: "in_review" }),
    ]);

    return ok({
      assets,
      articles,
      queue: [
        ...articles.map((article) => ({
          contentId: article.id,
          contentType: "article",
          label: article.title,
          matchId: article.matchId,
          status: article.status,
        })),
        ...assets.map((asset) => ({
          contentId: asset.id,
          contentType: "asset",
          label: asset.title,
          matchId: asset.matchId,
          status: asset.status,
        })),
      ],
      reviews,
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const payload = await readJson(request);
    const data = await createQaReview(request, payload);

    return created(data);
  } catch (error) {
    return apiError(error);
  }
}
