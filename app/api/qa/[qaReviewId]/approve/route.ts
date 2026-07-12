import { getArticleById, updateArticle } from "@/lib/db/articles";
import { getMediaAssetById, updateMediaAsset } from "@/lib/db/assets";
import { updateMatch } from "@/lib/db/matches";
import { createPublishingItem } from "@/lib/db/publishing";
import { getQaReview, updateQaReview } from "@/lib/db/qa";
import { createScorecardEntry, getScorecardByMatchId, updateScorecardEntry } from "@/lib/db/scorecard";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { apiError, ok, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  qaReviewId: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { qaReviewId } = await context.params;
    const reviewId = decodeURIComponent(qaReviewId);
    const review = await getQaReview(request, reviewId);

    await updateQaReview(request, reviewId, { status: "approved" });

    if (review.contentType === "article") {
      const article = await getArticleById(request, review.contentId);
      const updatedArticle = await updateArticle(request, article.id, {
        status: "approved",
        workflowStep: article.type === "ATG" ? "scorecard" : "atomiser",
      });

      if (article.type === "ATG") {
        const existingScorecard = await getScorecardByMatchId(request, article.matchId);

        if (existingScorecard) {
          await updateScorecardEntry(request, existingScorecard.id, {
            atgArticleId: article.id,
            learningNote:
              existingScorecard.learningNote ??
              "ATG approved; compare the BTG read with what happened.",
            workflowStep: "scorecard",
          });
        } else {
          await createScorecardEntry(request, {
            articleId: article.id,
            atgArticleId: article.id,
            headline: `${article.title} scorecard memory`,
            keyMoments: ["ATG approved"],
            learningNote:
              "ATG approved; compare the BTG read with what happened.",
            matchId: article.matchId,
            responsibleWording: article.responsibleWording,
            status: "draft",
            summary: "Post-match accountability entry created from the approved ATG article.",
            whatFailed: ["Add what failed after review."],
            whatHeld: ["Add what held after review."],
            workflowStep: "scorecard",
          });
        }

        await updateMatch(request, article.matchId, {
          status: "reviewed",
          workflowStep: "scorecard",
        });
        await createWorkflowEvent(request, {
          articleId: article.id,
          eventType: "atg_approved",
          matchId: article.matchId,
          toStatus: "reviewed",
        });

        return ok({
          article: updatedArticle,
          nextRoute: `/scorecard?matchId=${encodeURIComponent(article.matchId)}`,
        });
      }

      await updateMatch(request, article.matchId, {
        status: "atomising",
        workflowStep: "atomiser",
      });
      await createWorkflowEvent(request, {
        articleId: article.id,
        eventType: "article_approved",
        matchId: article.matchId,
        toStatus: "atomising",
      });

      return ok({
        article: updatedArticle,
        nextRoute: `/atomiser?articleId=${encodeURIComponent(article.id)}`,
      });
    }

    const asset = await getMediaAssetById(request, review.contentId);
    const updatedAsset = await updateMediaAsset(request, asset.id, {
      status: "approved",
      workflowStep: "publishing",
    });

    await createPublishingItem(request, {
      articleId: asset.sourceArticleId,
      assetIds: [asset.id],
      channel: asset.channel,
      matchId: asset.matchId,
      publishAt: asset.scheduledAt ?? new Date().toISOString(),
      qaApprovedBy: "QA reviewer",
      responsibleWording: asset.responsibleWording,
      status: "ready",
      workflowStep: "publishing",
    });
    await createWorkflowEvent(request, {
      eventType: "asset_approved",
      matchId: asset.matchId,
      mediaAssetId: asset.id,
      toStatus: "scheduled",
    });

    return ok({
      asset: updatedAsset,
      nextRoute: "/publishing",
    });
  } catch (error) {
    return apiError(error);
  }
}
