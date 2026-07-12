import type {
  Article,
  Match,
  MediaAsset,
  PublishingItem,
  ScorecardItem,
  ShepherdInterpretation,
} from "@/lib/types";

type JsonRecord = Record<string, unknown>;

export type BackendCollection =
  | "articles"
  | "assets"
  | "matches"
  | "publishing"
  | "scorecard"
  | "shepherd";

export type BackendItemMap = {
  articles: Article;
  assets: MediaAsset;
  matches: Match;
  publishing: PublishingItem;
  scorecard: ScorecardItem;
  shepherd: ShepherdInterpretation;
};

export const collectionTables: Record<BackendCollection, string> = {
  articles: "articles",
  assets: "media_assets",
  matches: "matches",
  publishing: "publishing_items",
  scorecard: "scorecard_entries",
  shepherd: "shepherd_interpretations",
};

function arrayValue<T>(value: unknown, fallback: T[] = []) {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

export function rowToMatch(row: JsonRecord): Match {
  return {
    audienceRelevance: text(row.audience_relevance),
    awayTeam: text(row.away_team),
    competition: text(row.competition),
    contentAngle: text(row.content_angle),
    createdAt: text(row.created_at),
    editorialPriority: row.editorial_priority === "high" ? "high" : "standard",
    homeTeam: text(row.home_team),
    id: text(row.id),
    internalLinks: arrayValue<string>(row.internal_links),
    keyNarrative: text(row.key_narrative),
    kickoffAt: text(row.kickoff_at),
    matchCode: text(row.match_code) || undefined,
    operatorProofNote: text(row.operator_proof_note),
    priorityScore: numberValue(row.priority_score),
    priorityTier: row.priority_tier as Match["priorityTier"],
    responsibleWording: text(row.responsible_wording),
    sourceChecks: arrayValue(row.source_checks),
    stage: text(row.stage),
    status: row.status as Match["status"],
    targetGeo: text(row.target_geo),
    updatedAt: text(row.updated_at),
    venue: text(row.venue),
    workflowStep: row.workflow_step as Match["workflowStep"],
  };
}

export function matchToRow(match: Match) {
  return {
    audience_relevance: match.audienceRelevance,
    away_team: match.awayTeam,
    competition: match.competition,
    content_angle: match.contentAngle,
    created_at: match.createdAt,
    editorial_priority: match.editorialPriority,
    home_team: match.homeTeam,
    id: match.id,
    internal_links: match.internalLinks ?? [],
    key_narrative: match.keyNarrative,
    kickoff_at: match.kickoffAt,
    match_code: match.matchCode,
    operator_proof_note: match.operatorProofNote,
    priority_score: match.priorityScore,
    priority_tier: match.priorityTier,
    responsible_wording: match.responsibleWording,
    source_checks: match.sourceChecks ?? [],
    stage: match.stage,
    status: match.status,
    target_geo: match.targetGeo,
    updated_at: match.updatedAt,
    venue: match.venue,
    workflow_step: match.workflowStep,
  };
}

export function rowToShepherd(row: JsonRecord): ShepherdInterpretation {
  return {
    createdAt: text(row.created_at),
    editorialTakeaways: arrayValue<string>(row.editorial_takeaways),
    id: text(row.id),
    matchId: text(row.match_id),
    outcomes: arrayValue(row.outcomes),
    plainLanguageRead: text(row.plain_language_read),
    responsibleAngleSummary: text(row.responsible_angle_summary),
  };
}

export function shepherdToRow(item: ShepherdInterpretation) {
  return {
    created_at: item.createdAt,
    editorial_takeaways: item.editorialTakeaways,
    id: item.id,
    match_id: item.matchId,
    outcomes: item.outcomes,
    plain_language_read: item.plainLanguageRead,
    responsible_angle_summary: item.responsibleAngleSummary,
  };
}

export function rowToArticle(row: JsonRecord): Article {
  return {
    body: text(row.body),
    createdAt: text(row.created_at),
    guardrails: arrayValue(row.guardrails),
    id: text(row.id),
    internalLinks: arrayValue<string>(row.internal_links),
    matchId: text(row.match_id),
    metaDescription: text(row.meta_description),
    outline: arrayValue<string>(row.outline),
    responsibleWording: text(row.responsible_wording),
    seoBasicsComplete: Boolean(row.seo_basics_complete),
    shepherdId: text(row.shepherd_id),
    status: row.status as Article["status"],
    title: text(row.title),
    type: row.type as Article["type"],
    updatedAt: text(row.updated_at),
    workflowStep: row.workflow_step as Article["workflowStep"],
  };
}

export function articleToRow(article: Article) {
  return {
    body: article.body,
    created_at: article.createdAt,
    guardrails: article.guardrails,
    id: article.id,
    internal_links: article.internalLinks,
    match_id: article.matchId,
    meta_description: article.metaDescription,
    outline: article.outline,
    responsible_wording: article.responsibleWording,
    seo_basics_complete: article.seoBasicsComplete,
    shepherd_id: article.shepherdId,
    status: article.status,
    title: article.title,
    type: article.type,
    updated_at: article.updatedAt,
    workflow_step: article.workflowStep,
  };
}

export function rowToAsset(row: JsonRecord): MediaAsset {
  return {
    channel: row.channel as MediaAsset["channel"],
    content: text(row.content),
    createdAt: text(row.created_at),
    format: row.format as MediaAsset["format"],
    id: text(row.id),
    matchId: text(row.match_id),
    owner: text(row.owner),
    previewText: text(row.preview_text),
    responsibleWording: text(row.responsible_wording),
    scheduledAt: text(row.scheduled_at),
    sourceArticleId: text(row.source_article_id),
    status: row.status as MediaAsset["status"],
    title: text(row.title),
    updatedAt: text(row.updated_at),
    workflowStep: row.workflow_step as MediaAsset["workflowStep"],
  };
}

export function assetToRow(asset: MediaAsset) {
  return {
    channel: asset.channel,
    content: asset.content,
    created_at: asset.createdAt,
    format: asset.format,
    id: asset.id,
    match_id: asset.matchId,
    owner: asset.owner,
    preview_text: asset.previewText,
    responsible_wording: asset.responsibleWording,
    scheduled_at: asset.scheduledAt,
    source_article_id: asset.sourceArticleId,
    status: asset.status,
    title: asset.title,
    updated_at: asset.updatedAt,
    workflow_step: asset.workflowStep,
  };
}

export function rowToPublishing(row: JsonRecord): PublishingItem {
  return {
    articleId: text(row.article_id),
    assetId: text(row.asset_id) || undefined,
    assetIds: arrayValue<string>(row.asset_ids),
    channel: row.channel as PublishingItem["channel"],
    format: (text(row.format) || undefined) as PublishingItem["format"],
    id: text(row.id),
    matchId: text(row.match_id),
    owner: text(row.owner) || undefined,
    publishAt: text(row.publish_at),
    qaApprovedBy: text(row.qa_approved_by),
    responsibleWording: text(row.responsible_wording),
    scheduledAt: text(row.scheduled_at) || undefined,
    status: row.status as PublishingItem["status"],
    title: text(row.title) || undefined,
    workflowStep: row.workflow_step as PublishingItem["workflowStep"],
  };
}

export function publishingToRow(item: PublishingItem) {
  return {
    article_id: item.articleId,
    asset_id: item.assetId,
    asset_ids: item.assetIds,
    channel: item.channel,
    format: item.format,
    id: item.id,
    match_id: item.matchId,
    owner: item.owner,
    publish_at: item.publishAt,
    qa_approved_by: item.qaApprovedBy,
    responsible_wording: item.responsibleWording,
    scheduled_at: item.scheduledAt,
    status: item.status,
    title: item.title,
    workflow_step: item.workflowStep,
  };
}

export function rowToScorecard(row: JsonRecord): ScorecardItem {
  return {
    articleId: text(row.article_id),
    atgArticleId: text(row.atg_article_id),
    btgArticleId: text(row.btg_article_id),
    headline: text(row.headline),
    id: text(row.id),
    keyMoments: arrayValue<string>(row.key_moments),
    learningNote: text(row.learning_note),
    matchId: text(row.match_id),
    responsibleWording: text(row.responsible_wording),
    status: row.status as ScorecardItem["status"],
    summary: text(row.summary),
    updatedAt: text(row.updated_at),
    whatFailed: arrayValue<string>(row.what_failed),
    whatHeld: arrayValue<string>(row.what_held),
    workflowStep: row.workflow_step as ScorecardItem["workflowStep"],
  };
}

export function scorecardToRow(item: ScorecardItem) {
  return {
    article_id: item.articleId,
    atg_article_id: item.atgArticleId,
    btg_article_id: item.btgArticleId,
    headline: item.headline,
    id: item.id,
    key_moments: item.keyMoments,
    learning_note: item.learningNote,
    match_id: item.matchId,
    responsible_wording: item.responsibleWording,
    status: item.status,
    summary: item.summary,
    updated_at: item.updatedAt,
    what_failed: item.whatFailed,
    what_held: item.whatHeld,
    workflow_step: item.workflowStep,
  };
}

export function rowToItem<Name extends BackendCollection>(
  collection: Name,
  row: JsonRecord,
): BackendItemMap[Name] {
  const mapper = {
    articles: rowToArticle,
    assets: rowToAsset,
    matches: rowToMatch,
    publishing: rowToPublishing,
    scorecard: rowToScorecard,
    shepherd: rowToShepherd,
  }[collection];

  return mapper(row) as BackendItemMap[Name];
}

export function itemToRow<Name extends BackendCollection>(
  collection: Name,
  item: BackendItemMap[Name],
) {
  const mapper = {
    articles: articleToRow,
    assets: assetToRow,
    matches: matchToRow,
    publishing: publishingToRow,
    scorecard: scorecardToRow,
    shepherd: shepherdToRow,
  }[collection];

  return mapper(item as never);
}
