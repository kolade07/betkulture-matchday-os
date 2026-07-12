export type WorkflowStepId =
  | "dashboard"
  | "match_intake"
  | "shepherd"
  | "editor"
  | "qa_article"
  | "atomiser"
  | "qa_asset"
  | "publishing"
  | "public_hub"
  | "match_detail"
  | "scorecard";

export type MatchStatus =
  | "intake"
  | "interpreting"
  | "drafting"
  | "qa"
  | "atomising"
  | "scheduled"
  | "published"
  | "reviewed"
  | "in_review";

export type PriorityTier = "S-tier" | "A-tier" | "B-tier";

export type SourceCheck = {
  label: string;
  status: "pending" | "confirmed" | "not_required";
};

export type WorkflowSourceMap = import("@/lib/masterWorkflow").SourceMap;
export type WorkflowLiveDataBundle = import("@/lib/masterWorkflow").LiveDataBundle;
export type WorkflowAIIntelligenceBrief = import("@/lib/masterWorkflow").AIIntelligenceBrief;

export type Match = {
  id: string;
  matchCode?: string;
  competition: string;
  targetGeo?: string;
  priorityScore?: number;
  priorityTier?: PriorityTier;
  stage: string;
  venue: string;
  kickoffAt: string;
  homeTeam: string;
  awayTeam: string;
  status: MatchStatus;
  editorialPriority: "standard" | "high";
  audienceRelevance?: string;
  contentAngle?: string;
  keyNarrative?: string;
  internalLinks?: string[];
  sourceChecks?: SourceCheck[];
  liveDataBundles?: WorkflowLiveDataBundle[];
  aiIntelligenceBriefs?: WorkflowAIIntelligenceBrief[];
  sourceMap?: WorkflowSourceMap;
  operatorProofNote?: string;
  responsibleWording: string;
  workflowStep?: WorkflowStepId;
  createdAt?: string;
  updatedAt?: string;
};

export type ShepherdOutcome = {
  id: string;
  label: string;
  summary: string;
  editorialUse: string;
};

export type ShepherdInterpretation = {
  id: string;
  matchId: string;
  outcomes: ShepherdOutcome[];
  plainLanguageRead: string;
  editorialTakeaways: string[];
  responsibleAngleSummary: string;
  createdAt: string;
};

export type ArticleType = "BTG" | "ATG" | "BettingIQ" | "OperatorProof";

export type ArticleStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "published"
  | "needs_revision"
  | "removed_from_review";

export type GuardrailStatus = "pass" | "warning" | "fail";

export type GuardrailCheck = {
  id: string;
  label: string;
  status: GuardrailStatus;
  note: string;
};

export type Article = {
  id: string;
  matchId: string;
  shepherdId: string;
  type: ArticleType;
  title: string;
  metaDescription: string;
  body: string;
  outline: string[];
  internalLinks: string[];
  seoBasicsComplete: boolean;
  guardrails: GuardrailCheck[];
  liveDataBundles?: WorkflowLiveDataBundle[];
  aiIntelligenceBriefs?: WorkflowAIIntelligenceBrief[];
  sourceMap?: WorkflowSourceMap;
  status: ArticleStatus;
  responsibleWording: string;
  liveResearchUsed?: boolean;
  aiIntelligenceBriefUsed?: boolean;
  workflowStep?: WorkflowStepId;
  createdAt: string;
  updatedAt: string;
};

export type Channel =
  | "X"
  | "Instagram"
  | "TikTok"
  | "Facebook"
  | "WhatsApp"
  | "Telegram"
  | "Blog";

export type AssetFormat =
  | "Thread"
  | "Carousel"
  | "VideoScript"
  | "Caption"
  | "GraphicBrief"
  | "CommunityTeaser"
  | "BlogPost";

export type AssetStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "scheduled"
  | "published"
  | "needs_revision"
  | "removed_from_review";

export type MediaAsset = {
  id: string;
  sourceArticleId: string;
  matchId: string;
  channel: Channel;
  format: AssetFormat;
  title: string;
  content: string;
  previewText?: string;
  status: AssetStatus;
  owner?: string;
  scheduledAt?: string;
  responsibleWording: string;
  workflowStep?: WorkflowStepId;
  createdAt: string;
  updatedAt: string;
};

export type PublishingStatus =
  | "ready"
  | "needs_qa"
  | "queued"
  | "scheduled"
  | "published"
  | "held";

export type PublishingItem = {
  id: string;
  matchId: string;
  articleId: string;
  assetId?: string;
  assetIds: string[];
  channel: Channel;
  format?: AssetFormat;
  owner?: string;
  status: PublishingStatus;
  title?: string;
  publishAt: string;
  scheduledAt?: string;
  qaApprovedBy: string;
  responsibleWording: string;
  sourceMap?: WorkflowSourceMap;
  workflowStep?: WorkflowStepId;
};

export type ScorecardItem = {
  id: string;
  matchId: string;
  articleId: string;
  btgArticleId?: string;
  atgArticleId?: string;
  headline: string;
  summary: string;
  keyMoments: string[];
  whatHeld?: string[];
  whatFailed?: string[];
  learningNote?: string;
  status: "draft" | "published";
  responsibleWording: string;
  workflowStep?: WorkflowStepId;
  updatedAt: string;
};

export type QaReviewContentType = "article" | "asset";

export type QaReviewStatus = "open" | "approved" | "needs_revision";

export type QaReview = {
  id: string;
  contentType: QaReviewContentType;
  contentId: string;
  status: QaReviewStatus;
  reviewerId?: string;
  note?: string;
  guardrailScan?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type UserRole =
  | "owner"
  | "admin"
  | "editor"
  | "reviewer"
  | "client_viewer";

export type OrganizationType =
  | "internal"
  | "operator"
  | "affiliate"
  | "agency"
  | "community";

export type Organization = {
  id: string;
  name: string;
  type: OrganizationType;
  targetGeo?: string;
  contentNeeds?: string[];
  lifecycleStage?: string;
  onboardingStatus?: string;
  hubspotCompanyId?: string;
  createdAt: string;
  updatedAt: string;
};

export type UserProfile = {
  id: string;
  email?: string;
  fullName?: string;
  role?: UserRole;
  activeOrganizationId?: string;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationMember = {
  id: string;
  organizationId: string;
  userId: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type MatchRecord = Match & {
  matchCode?: string;
  organizationId?: string;
  publicStatus?: boolean;
  metadata?: Record<string, unknown>;
};

export type ArticleVersion = {
  id: string;
  articleId: string;
  versionNumber: number;
  snapshot: Article;
  createdBy?: string;
  createdAt: string;
};

export type QAComment = {
  id: string;
  qaReviewId: string;
  authorUserId?: string;
  body: string;
  createdAt: string;
};

export type WorkflowEvent = {
  id: string;
  organizationId?: string;
  matchId?: string;
  articleId?: string;
  mediaAssetId?: string;
  eventType: string;
  fromStatus?: string;
  toStatus?: string;
  metadata?: Record<string, unknown>;
  actorUserId?: string;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  organizationId?: string;
  actorUserId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

export type HubSpotSyncLog = {
  id: string;
  organizationId?: string;
  matchId?: string;
  articleId?: string;
  mediaAssetId?: string;
  externalId?: string;
  direction: "outbound" | "inbound";
  objectType: string;
  eventType: string;
  status: "pending" | "synced" | "failed" | "skipped";
  payload?: Record<string, unknown>;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
};

export type ScorecardEntry = ScorecardItem & {
  fixture?: string;
  btgStatus?: string;
  atgStatus?: string;
  isPublic?: boolean;
};
