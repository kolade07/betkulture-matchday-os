import { updateArticle } from "@/lib/db/articles";
import { updateMediaAsset } from "@/lib/db/assets";
import { getQaReview, updateQaReview } from "@/lib/db/qa";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  qaReviewId: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { qaReviewId } = await context.params;
    const reviewId = decodeURIComponent(qaReviewId);
    const payload = await readJson<{ note?: string }>(request);
    const review = await getQaReview(request, reviewId);
    const updatedReview = await updateQaReview(request, reviewId, {
      note: payload.note,
      status: "needs_revision",
    });

    if (review.contentType === "article") {
      await updateArticle(request, review.contentId, {
        status: "needs_revision",
        workflowStep: "editor",
      });
      await createWorkflowEvent(request, {
        articleId: review.contentId,
        eventType: "article_revision_requested",
        metadata: { note: payload.note },
      });
    } else {
      await updateMediaAsset(request, review.contentId, {
        status: "needs_revision",
        workflowStep: "atomiser",
      });
      await createWorkflowEvent(request, {
        eventType: "asset_revision_requested",
        mediaAssetId: review.contentId,
        metadata: { note: payload.note },
      });
    }

    return ok(updatedReview);
  } catch (error) {
    return apiError(error);
  }
}
