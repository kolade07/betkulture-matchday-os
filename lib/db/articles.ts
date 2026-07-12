import { nanoid } from "nanoid";
import { articleSchema, articleUpdateSchema } from "@/lib/schemas";
import { upsertRow } from "@/lib/server/supabaseRest";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { Article, ArticleStatus } from "@/lib/types";

export async function createArticle(request: Request, input: unknown) {
  const parsed = articleSchema.parse(input);
  const now = new Date().toISOString();
  const article: Article = {
    ...parsed,
    createdAt: now,
    guardrails: parsed.guardrails,
    id: parsed.id ?? `article-${parsed.matchId}-${parsed.type.toLowerCase()}-${nanoid(6)}`,
    shepherdId: parsed.shepherdId ?? `shepherd-${parsed.matchId}`,
    updatedAt: now,
    workflowStep: parsed.workflowStep as Article["workflowStep"],
  };

  return upsertWorkflowItem("articles", request, article);
}

export async function updateArticle(request: Request, articleId: string, input: unknown) {
  return updateWorkflowItem(
    "articles",
    request,
    articleId,
    articleUpdateSchema.parse(input) as Partial<Article>,
  );
}

export async function getArticleById(request: Request, articleId: string) {
  return getWorkflowItem("articles", request, articleId);
}

export async function getArticlesByMatchId(request: Request, matchId: string) {
  return listWorkflowItems("articles", request, { matchId });
}

export async function getApprovedArticles(request: Request, _organizationId?: string) {
  return listWorkflowItems("articles", request, { status: "approved" });
}

export async function createArticleVersion(
  request: Request,
  articleId: string,
  snapshot: Article,
) {
  const existingVersions = await upsertRow<Record<string, unknown>>(
    "article_versions",
    request,
    {
      article_id: articleId,
      id: `version-${articleId}-${Date.now()}`,
      snapshot,
      version_number: Date.now(),
    },
  );

  return existingVersions;
}

export async function updateArticleStatus(
  request: Request,
  articleId: string,
  status: ArticleStatus,
) {
  return updateWorkflowItem("articles", request, articleId, { status });
}
