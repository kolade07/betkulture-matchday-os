import { ApiError, apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { Article, MediaAsset, ScorecardItem } from "@/lib/types";

type WorkflowEvent =
  | "match_intake_saved"
  | "shepherd_used"
  | "article_sent_to_qa"
  | "article_approved"
  | "asset_pack_generated"
  | "asset_approved"
  | "asset_scheduled"
  | "atg_article_approved";

type TransitionRequest = {
  articleId?: string;
  assetId?: string;
  assetIds?: string[];
  event: WorkflowEvent;
  matchId?: string;
};

function requireField(value: string | undefined, label: string) {
  if (!value) {
    throw new ApiError(400, `${label} is required.`);
  }

  return value;
}

async function approveArticle(request: Request, article: Article) {
  const approvedArticle = await updateWorkflowItem("articles", request, article.id, {
    status: "approved",
    workflowStep: article.type === "ATG" ? "scorecard" : "atomiser",
  });

  if (article.type === "ATG") {
    const scorecards = await listWorkflowItems("scorecard", request, {
      matchId: article.matchId,
    });
    const existingScorecard = scorecards[0];

    if (existingScorecard) {
      await updateWorkflowItem("scorecard", request, existingScorecard.id, {
        articleId: article.id,
        atgArticleId: article.id,
        learningNote:
          existingScorecard.learningNote ??
          "ATG approved; compare the BTG read with what happened on the pitch.",
        workflowStep: "scorecard",
      });
    } else {
      const scorecard: ScorecardItem = {
        articleId: article.id,
        atgArticleId: article.id,
        headline: `${article.title} scorecard memory`,
        id: `score-${article.matchId}`,
        keyMoments: ["ATG review approved"],
        learningNote:
          "ATG approved; compare the BTG read with what happened on the pitch.",
        matchId: article.matchId,
        responsibleWording: article.responsibleWording,
        status: "draft",
        summary:
          "Scorecard entry created from the approved ATG article for accountability.",
        updatedAt: new Date().toISOString(),
        whatFailed: ["Add what failed after reviewing the match evidence."],
        whatHeld: ["Add what held after reviewing the match evidence."],
        workflowStep: "scorecard",
      };

      await upsertWorkflowItem("scorecard", request, scorecard);
    }

    await updateWorkflowItem("matches", request, article.matchId, {
      status: "reviewed",
      workflowStep: "scorecard",
    });
  } else {
    await updateWorkflowItem("matches", request, article.matchId, {
      status: "atomising",
      workflowStep: "atomiser",
    });
  }

  return approvedArticle;
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);
    const payload = await readJson<TransitionRequest>(request);

    switch (payload.event) {
      case "match_intake_saved": {
        const matchId = requireField(payload.matchId, "matchId");
        const data = await updateWorkflowItem("matches", request, matchId, {
          status: "interpreting",
          workflowStep: "shepherd",
        });

        return ok(data);
      }
      case "shepherd_used": {
        const matchId = requireField(payload.matchId, "matchId");
        const data = await updateWorkflowItem("matches", request, matchId, {
          status: "drafting",
          workflowStep: "editor",
        });

        return ok(data);
      }
      case "article_sent_to_qa": {
        const articleId = requireField(payload.articleId, "articleId");
        const article = await getWorkflowItem("articles", request, articleId);
        const data = await updateWorkflowItem("articles", request, articleId, {
          status: "in_review",
          workflowStep: "qa_article",
        });

        await updateWorkflowItem("matches", request, article.matchId, {
          status: "qa",
          workflowStep: "qa_article",
        });

        return ok(data);
      }
      case "article_approved":
      case "atg_article_approved": {
        const articleId = requireField(payload.articleId, "articleId");
        const article = await getWorkflowItem("articles", request, articleId);
        const data = await approveArticle(request, article);

        return ok(data);
      }
      case "asset_pack_generated": {
        const assetIds = payload.assetIds ?? [];
        const updatedAssets: MediaAsset[] = [];

        for (const assetId of assetIds) {
          updatedAssets.push(
            await updateWorkflowItem("assets", request, assetId, {
              status: "in_review",
              workflowStep: "qa_asset",
            }),
          );
        }

        return ok(updatedAssets);
      }
      case "asset_approved": {
        const assetId = requireField(payload.assetId, "assetId");
        const data = await updateWorkflowItem("assets", request, assetId, {
          status: "approved",
          workflowStep: "publishing",
        });

        return ok(data);
      }
      case "asset_scheduled": {
        const assetId = requireField(payload.assetId, "assetId");
        const asset = await getWorkflowItem("assets", request, assetId);
        const data = await updateWorkflowItem("assets", request, assetId, {
          status: "scheduled",
          workflowStep: "publishing",
        });

        await updateWorkflowItem("matches", request, asset.matchId, {
          status: "scheduled",
          workflowStep: "publishing",
        });

        return ok(data);
      }
      default:
        return ok({ ignored: true });
    }
  } catch (error) {
    return apiError(error);
  }
}
