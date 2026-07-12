import { createArticleVersion, getArticleById, updateArticle } from "@/lib/db/articles";
import { updateMatch } from "@/lib/db/matches";
import { createQaReview } from "@/lib/db/qa";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { getRouteForWorkflowStep } from "@/lib/routes";
import {
  buildGuardrailChecklist,
  scanArticle,
} from "@/lib/services/guardrailService";
import { apiError, ok, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const articleId = decodeURIComponent(id);
    const article = await getArticleById(request, articleId);
    const scan = scanArticle(article);
    const guardrails = buildGuardrailChecklist(scan);
    const updatedArticle = await updateArticle(request, articleId, {
      guardrails,
      status: "in_review",
      workflowStep: "qa_article",
    });

    await createArticleVersion(request, articleId, updatedArticle);
    await updateMatch(request, article.matchId, {
      status: "qa",
      workflowStep: "qa_article",
    });
    await createQaReview(request, {
      contentId: articleId,
      contentType: "article",
      guardrailScan: scan,
      status: "open",
    });
    await createWorkflowEvent(request, {
      articleId,
      eventType: "article_sent_to_qa",
      matchId: article.matchId,
      toStatus: "qa",
    });

    return ok({
      article: updatedArticle,
      guardrails,
      nextRoute: `/qa?contentType=article&articleId=${encodeURIComponent(articleId)}`,
      workflowRoute: getRouteForWorkflowStep("qa_article", article.matchId),
    });
  } catch (error) {
    return apiError(error);
  }
}
