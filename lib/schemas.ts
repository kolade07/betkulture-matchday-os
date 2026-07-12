import { z } from "zod";
import {
  articleStatuses,
  articleTypes,
  assetFormats,
  assetStatuses,
  channels,
  guardrailStatuses,
  hubspotSyncStatuses,
  matchStatuses,
  organizationTypes,
  publishingStatuses,
  qaStatuses,
  userRoles,
} from "@/lib/enums";

export const idSchema = z.string().min(1);

export const sourceCheckSchema = z.object({
  label: z.string().min(1),
  status: z.enum(["pending", "confirmed", "not_required"]),
});

export const guardrailCheckSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  note: z.string().min(1),
  status: z.enum(guardrailStatuses),
});

export const organizationSchema = z.object({
  contentNeeds: z.array(z.string()).default([]),
  hubspotCompanyId: z.string().optional(),
  id: idSchema.optional(),
  lifecycleStage: z.string().optional(),
  name: z.string().min(1),
  onboardingStatus: z.string().optional(),
  targetGeo: z.string().optional(),
  type: z.enum(organizationTypes).default("internal"),
});

export const userProfileSchema = z.object({
  activeOrganizationId: z.string().optional(),
  email: z.string().email().optional(),
  fullName: z.string().optional(),
  id: idSchema,
  role: z.enum(userRoles).optional(),
});

export const organizationMemberSchema = z.object({
  id: idSchema.optional(),
  organizationId: idSchema,
  role: z.enum(userRoles),
  userId: idSchema,
});

export const matchCreateSchema = z.object({
  audienceRelevance: z.string().optional(),
  awayTeam: z.string().optional(),
  competition: z.string().optional(),
  contentAngle: z.string().min(1),
  editorialPriority: z.enum(["standard", "high"]).default("standard"),
  fixture: z.string().optional(),
  homeTeam: z.string().optional(),
  id: z.string().optional(),
  internalLinks: z.array(z.string()).default([]),
  keyNarrative: z.string().optional(),
  kickoff: z.string().optional(),
  kickoffAt: z.string().optional(),
  matchCode: z.string().optional(),
  operatorProofNote: z.string().optional(),
  organizationId: z.string().optional(),
  priorityScore: z.number().int().min(0).max(100).optional(),
  priorityTier: z.enum(["S-tier", "A-tier", "B-tier"]).optional(),
  responsibleNote: z.string().optional(),
  responsibleWording: z.string().optional(),
  round: z.string().optional(),
  sourceChecks: z.array(sourceCheckSchema).default([]),
  stage: z.string().optional(),
  status: z.enum(matchStatuses).default("intake"),
  targetGeo: z.string().min(1),
  teamA: z.string().optional(),
  teamB: z.string().optional(),
  tournament: z.string().optional(),
  venue: z.string().min(1),
  workflowStep: z.string().optional(),
});

export const matchUpdateSchema = matchCreateSchema.partial();

export const shepherdOutcomeSchema = z.object({
  editorialUse: z.string().min(1),
  id: idSchema.optional(),
  label: z.string().min(1),
  summary: z.string().min(1),
});

export const shepherdCreateSchema = z.object({
  editorialTakeaways: z.array(z.string()).default([]),
  id: idSchema.optional(),
  matchId: idSchema.optional(),
  outcomes: z.array(shepherdOutcomeSchema).default([]),
  plainLanguageRead: z.string().min(1),
  responsibleAngleSummary: z.string().min(1),
});

export const articleSchema = z.object({
  body: z.string().min(1),
  guardrails: z.array(guardrailCheckSchema).default([]),
  id: idSchema.optional(),
  internalLinks: z.array(z.string()).default([]),
  matchId: idSchema,
  metaDescription: z.string().min(1),
  outline: z.array(z.string()).default([]),
  responsibleWording: z.string().min(1),
  seoBasicsComplete: z.boolean().default(false),
  shepherdId: z.string().optional(),
  status: z.enum(articleStatuses).default("draft"),
  title: z.string().min(1),
  type: z.enum(articleTypes).default("BTG"),
  workflowStep: z.string().optional(),
});

export const articleUpdateSchema = articleSchema.partial();

export const articleVersionSchema = z.object({
  articleId: idSchema,
  createdBy: z.string().optional(),
  id: idSchema.optional(),
  snapshot: z.record(z.string(), z.unknown()),
  versionNumber: z.number().int().positive().optional(),
});

export const mediaAssetSchema = z.object({
  channel: z.enum(channels),
  content: z.string().min(1),
  format: z.enum(assetFormats),
  id: idSchema.optional(),
  matchId: idSchema,
  owner: z.string().optional(),
  previewText: z.string().optional(),
  responsibleWording: z.string().min(1),
  scheduledAt: z.string().optional(),
  sourceArticleId: idSchema,
  status: z.enum(assetStatuses).default("draft"),
  title: z.string().min(1),
  workflowStep: z.string().optional(),
});

export const mediaAssetUpdateSchema = mediaAssetSchema.partial();

export const qaReviewSchema = z.object({
  contentId: idSchema,
  contentType: z.enum(["article", "asset"]),
  guardrailScan: z.record(z.string(), z.unknown()).default({}),
  id: idSchema.optional(),
  note: z.string().optional(),
  reviewerId: z.string().optional(),
  status: z.enum(["open", "approved", "needs_revision"]).default("open"),
});

export const qaCommentSchema = z.object({
  authorUserId: z.string().optional(),
  body: z.string().min(1),
  id: idSchema.optional(),
  qaReviewId: idSchema,
});

export const publishingItemSchema = z.object({
  articleId: idSchema,
  assetId: z.string().optional(),
  assetIds: z.array(z.string()).default([]),
  channel: z.enum(channels),
  format: z.enum(assetFormats).optional(),
  id: idSchema.optional(),
  matchId: idSchema,
  owner: z.string().optional(),
  publishAt: z.string(),
  qaApprovedBy: z.string().min(1),
  responsibleWording: z.string().min(1),
  scheduledAt: z.string().optional(),
  status: z.enum(publishingStatuses).default("ready"),
  title: z.string().optional(),
  workflowStep: z.string().optional(),
});

export const publishingUpdateSchema = publishingItemSchema.partial();

export const scorecardSchema = z.object({
  articleId: idSchema,
  atgArticleId: z.string().optional(),
  btgArticleId: z.string().optional(),
  fixture: z.string().optional(),
  headline: z.string().min(1),
  id: idSchema.optional(),
  isPublic: z.boolean().default(false),
  keyMoments: z.array(z.string()).default([]),
  learningNote: z.string().optional(),
  matchId: idSchema,
  responsibleWording: z.string().min(1),
  status: z.enum(["draft", "published"]).default("draft"),
  summary: z.string().min(1),
  whatFailed: z.array(z.string()).default([]),
  whatHeld: z.array(z.string()).default([]),
  workflowStep: z.string().optional(),
});

export const workflowEventSchema = z.object({
  actorUserId: z.string().optional(),
  articleId: z.string().optional(),
  eventType: z.string().min(1),
  fromStatus: z.string().optional(),
  matchId: z.string().optional(),
  mediaAssetId: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
  organizationId: z.string().optional(),
  toStatus: z.string().optional(),
});

export const auditLogSchema = z.object({
  action: z.string().min(1),
  actorUserId: z.string().optional(),
  afterState: z.record(z.string(), z.unknown()).optional(),
  beforeState: z.record(z.string(), z.unknown()).optional(),
  entityId: z.string().optional(),
  entityType: z.string().min(1),
  metadata: z.record(z.string(), z.unknown()).default({}),
  organizationId: z.string().optional(),
});

export const hubspotSyncLogSchema = z.object({
  articleId: z.string().optional(),
  direction: z.enum(["outbound", "inbound"]),
  errorMessage: z.string().optional(),
  eventType: z.string().min(1),
  externalId: z.string().optional(),
  matchId: z.string().optional(),
  mediaAssetId: z.string().optional(),
  objectType: z.string().min(1),
  organizationId: z.string().optional(),
  payload: z.record(z.string(), z.unknown()).default({}),
  status: z.enum(hubspotSyncStatuses).default("pending"),
});

export const qaStatusSchema = z.enum(qaStatuses);
