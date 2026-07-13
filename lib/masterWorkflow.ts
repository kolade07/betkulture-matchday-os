import { bettingIqConceptTaxonomy, internalLinkLibrary } from "@/lib/internalLinks";
import { formatTeamName } from "@/lib/formatting";
import { scanContent } from "@/lib/guardrails";

export type MatchUserInput = {
  kickoffTime: string;
  matchDate: string;
  optionalNotes?: string;
  round: string;
  sourceLinks?: string[];
  targetGeo: string;
  teamA: string;
  teamB: string;
  tournament: string;
  venue: string;
};

export type MatchRecord = {
  aiEnrichment: {
    africanNigerianRelevance: string;
    audienceDemand: string;
    bettingIqConcept: string;
    communityAngle: string;
    contentAngle: string;
    designBriefDirection: string;
    fixture: string;
    internalLinkTargets: Array<{ label: string; reason: string; url: string }>;
    keyBattle: string;
    matchNarrative: string;
    modelQuestionToAnswer: string;
    operatorProofNote: string;
    primaryKeyword: string;
    previewMatchId: string;
    priorityScore: number;
    priorityTier: "S-tier" | "A-tier" | "B-tier" | "C-tier";
    editorNotes: string[];
    qualityWarnings: string[];
    reasoning: {
      audienceReason: string;
      bettingIqReason: string;
      contentAngleReason: string;
      priorityReason: string;
      relevanceReason: string;
    };
    requiredSourceChecks: string[];
    responsibleNote: string;
    riskOrUncertaintyAngle: string;
    scoringBreakdown: {
      africanNigerianRelevance: number;
      audienceDemand: number;
      contentOpportunity: number;
      matchImportance: number;
      timingSeoValue: number;
    };
    secondaryBettingIqConcept?: string;
    secondaryKeywords: string[];
    seoOpportunity: string;
    shepherdDataNeeded: string;
    suggestedMetaDescription: string;
    suggestedSeoTitle: string;
    socialAngle: string;
    whatCouldChangeTheRead: string;
    sourceMap?: SourceMap;
    qualityGate?: QualityGateResult;
  };
  articleBrief?: ArticleBrief;
  articleDraft?: ArticleDraft;
  articleSourceObject?: ArticleSourceObject;
  assetFolder?: AssetFolder;
  contentAngleCandidates?: ContentAngleCandidate[];
  createdAt: string;
  editedArticle?: EditedArticle;
  matchId: string;
  matchIntelligenceSnapshot?: MatchIntelligenceSnapshot;
  evidenceSnapshots?: EvidenceSnapshot[];
  liveDataBundles?: LiveDataBundle[];
  aiIntelligenceBriefs?: AIIntelligenceBrief[];
  onlineResearchSnapshot?: OnlineResearchSnapshot;
  outputFingerprints?: OutputFingerprint[];
  previewMatchId?: string;
  publishingItems?: WorkflowPublishingItem[];
  report?: MatchReport;
  selectedContentAngle?: SelectedContentAngle;
  shepherdData?: ShepherdInterpretationRecord;
  sourceFacts?: SourceFact[];
  socialAssets?: SocialAsset[];
  status:
    | "draft"
    | "intake_saved"
    | "shepherd_interpreted"
    | "article_generated"
    | "article_editing"
    | "article_saved"
    | "atomised"
    | "queued"
    | "scheduled"
    | "published"
    | "reported";
  updatedAt: string;
  userInput: MatchUserInput;
};

export type ArticleBrief = {
  audienceAngle: string;
  articleType: "BTG" | "ATG";
  atomiserNotes: string[];
  bettingIqConcept: string;
  biggestValueGap: string;
  briefId: string;
  contentAngle: string;
  createdAt: string;
  educationalMarketAngles: string;
  editedBriefText?: string;
  editorNotes: string[];
  externalSourceChecks: string[];
  fixture: string;
  h1: string;
  highestMarketView: string;
  internalLinkTargets: Array<{ label: string; reason?: string; url: string }>;
  keyBattle: string;
  keyBattleGuidance: string;
  keyDataPoints: string[];
  matchId: string;
  matchContext: string;
  matchInfo: string;
  metaDescription: string;
  nigerianAfricanRelevance: string;
  preMatchSummaryGuidance: string;
  primaryKeyword: string;
  qualityChecks: string[];
  qualityWarnings: string[];
  sourceMap?: SourceMap;
  qualityGate?: QualityGateResult;
  recommendedOutline: string[];
  responsibleLanguageGuidance: string;
  searchIntent: string;
  sectionInstructions: Array<{
    factsToVerify: string[];
    heading: string;
    keywordsToUse: string[];
    purpose: string;
    shepherdDataToReference: string[];
    suggestedWordCount: number;
    toneGuidance: string;
    writingInstructions: string;
  }>;
  semanticKeywords: string[];
  secondaryKeywords: string[];
  seoChecks: ArticleDraft["seoChecks"];
  seoTitle: string;
  shepherdSummary: string;
  shepherdMatchAngles: string[];
  sourceChecks: string[];
  strongestSignal: string;
  suggestedOutline: string[];
  teamContext: string;
  updatedAt: string;
  urlSlug: string;
  whatToAvoid: string[];
  whatCouldChangeTheRead: string;
  writingStyleNotes: string[];
};

export type ShepherdInterpretationRecord = {
  createdAt: string;
  interpretedRows: Array<{
    baselineProbability?: number;
    chanceRating: "LOW CHANCE" | "MID CHANCE" | "HIGH CHANCE";
    editorialAngle: string;
    eventOutcomePercentage?: number;
    interpretation: string;
    line?: string;
    marketScore?: number;
    marketViewPercentage?: number;
    modelScore?: number;
    outcomeTag?: string;
    riskNote: string;
    rowType: "teamA" | "draw" | "teamB";
    teamOrOutcome: string;
    totalSignal?: number;
    valueGap?: number;
  }>;
  mappingWarnings?: string[];
  matchId: string;
  matchSummary?: {
    articleUse: string;
    biggestNegativeValueGap?: string;
    biggestPositiveValueGap?: string;
    editorialLead: string;
    fixture: string;
    highestMarketView: string;
    mainValueGap: string;
    strongestSignal: string;
    teamA: string;
    teamB: string;
  };
  organisedTableRows?: Array<{
    advanced: {
      baselineProbability: string;
      certainty: string;
      cp: string;
      indicator: string;
      rawRow: string;
      rhthScore: string;
      totalSignal: string;
    };
    editorialAngle: string;
    eventOutcome: string;
    interpretation: string;
    marketView: string;
    outcome: string;
    riskNote: string;
    rowType: "teamA" | "draw" | "teamB";
    signal: string;
    valueGap: string;
  }>;
  parsedRows: Array<Record<string, string>>;
  rawInput: string;
  summary: {
    articleUseNotes: string[];
    drawRisk: string;
    editorialTakeaways: string[];
    publicMarketWarning: string;
    strongestSignal: string;
    weakestSignal: string;
  };
  qualityGate?: QualityGateResult;
  sourceMap?: SourceMap;
  updatedAt: string;
  xlsxExportUrl?: string;
};

export type ArticleDraft = {
  createdAt: string;
  editedDraftText?: string;
  h1: string;
  internalLinks: Array<{ label: string; url: string }>;
  matchId: string;
  metaDescription: string;
  qualityGate?: QualityGateResult;
  qualityScore?: number;
  qaWarnings: string[];
  sections: Array<{ body: string; heading: string; id: string }>;
  seoChecks: {
    h1Present: boolean;
    h2StructurePresent: boolean;
    internalLinksPresent: boolean;
    metaDescriptionLength: string;
    noGuaranteedLanguage: boolean;
    readabilityStatus: string;
    responsibleNotePresent: boolean;
    titleLength: string;
  };
  slug: string;
  sourceMap?: SourceMap;
  status: "generated" | "editing" | "saved" | "exported";
  title: string;
  updatedAt: string;
};

export type EditedArticle = {
  contentHtml: string;
  contentText: string;
  docExportUrl?: string;
  matchId: string;
  metaDescription: string;
  savedVersions: Array<{ contentHtml: string; savedAt: string; versionId: string }>;
  slug: string;
  title: string;
  updatedAt: string;
};

export type ArticleSourceObject = {
  articleAudience?: string;
  articleMessage?: string;
  articleTone?: string;
  articleTitle?: string;
  bodyHtml?: string;
  bodyText: string;
  contentMoment?: "BTG" | "ATG";
  createdAt: string;
  fixture?: string;
  forbiddenFragments?: string[];
  extractedAngles: string[];
  extractedHooks?: string[];
  extractedKeyPoints?: string[];
  extractedMatchAngles?: string[];
  extractedQuotes?: string[];
  extractedSections: Array<{ body: string; heading: string }>;
  extractedShepherdInsights?: string[];
  extractedStats: string[];
  fileName?: string;
  headings?: string[];
  linkedBriefId?: string;
  localisationAngle?: string;
  mainAngle?: string;
  matchId: string;
  metaDescription?: string;
  metaSummary?: string;
  keyBattle?: string;
  responsibleNote?: string;
  riskNotes?: string[];
  shepherdAngle?: string;
  topPicks?: string[];
  usableHooks?: string[];
  qualityChecks: ReturnType<typeof scanContent>;
  sourceMap?: SourceMap;
  sourceObjectId: string;
  sourceType: "imported_file" | "pasted_draft" | "editor_draft" | "saved_editor_article" | "imported_article" | "pasted_article";
  title: string;
  updatedAt: string;
};

export type SocialAsset = {
  assetId: string;
  body: string;
  comments?: AssetComment[];
  contentType:
    | "caption"
    | "thread"
    | "carousel"
    | "video_script"
    | "graphics_guide"
    | "flyer_copy"
    | "infographic_brief"
    | "community_prompt";
  createdAt: string;
  folderId: string;
  graphicsGuide?: {
    altText: string;
    assetType: string;
    canvaFigmaPrompt: string;
    canvasSize: string;
    colourMode: string;
    headline: string;
    iconDirection: string;
    imageDirection: string;
    layoutDirection: string;
    supportingText: string;
    visualHierarchy: string;
  };
  matchId: string;
  platform: "X" | "Instagram" | "TikTok" | "Facebook" | "WhatsApp" | "Telegram" | "LinkedIn";
  articleSectionsUsed?: string[];
  qualityChecks?: {
    articleConsistency: "pass" | "warning" | "fail";
    formatFit: "pass" | "warning" | "fail";
    issues: string[];
    noDummyText: "pass" | "warning" | "fail";
    originality: "pass" | "warning" | "fail";
    platformFit: "pass" | "warning" | "fail";
    responsibleLanguage: "pass" | "warning" | "fail";
    sourceGrounding: "pass" | "warning" | "fail";
    suggestedFixes: string[];
  };
  qaStatus: "unchecked" | "passed" | "needs_revision" | "removed_from_review";
  qualityScore?: number;
  qualityWarnings?: string[];
  publishingStatus?: "draft" | "queued" | "scheduled" | "published";
  script?: {
    CTA: string;
    hook: string;
    onScreenText: string[];
    sceneBeats: string[];
    visualDirection: string;
    voiceover: string;
  };
  selectedForQueue: boolean;
  shepherdInsightsUsed?: string[];
  slides?: Array<{ body: string; headline: string; slideNumber: number; visualDirection: string }>;
  sourceArticleVersionId?: string;
  sourceObjectId?: string;
  sourceMap?: SourceMap;
  structuredContent?: {
    CTA?: string;
    cardHeadline?: string;
    caption?: string;
    context?: string;
    discussionQuestion?: string;
    hashtags?: string[];
    hook?: string;
    layoutDirection?: string;
    posts?: Array<{ number: number; text: string }>;
    prompt?: string;
    qualityNotes?: string[];
    scenes?: Array<{ sceneNumber: number; voiceover: string; onScreenText: string; visualDirection: string }>;
    slides?: Array<{ body: string; headline: string; slideNumber: number; visualDirection: string }>;
    supportingText?: string;
    title?: string;
    visualHierarchy?: string;
  };
  summary?: string;
  toneProfile?: string;
  qualityGate?: QualityGateResult;
  title: string;
  updatedAt: string;
  versionNumber: number;
};

export type SourceMap = {
  articleBriefUsed: boolean;
  articleDraftUsed?: boolean;
  articleSourceObjectUsed: boolean;
  aiIntelligenceBriefId?: string;
  aiIntelligenceBriefUsed?: boolean;
  evidenceSnapshotId?: string;
  evidenceSnapshotUsed?: boolean;
  contextFilesUsed?: string[];
  confidence: "low" | "medium" | "high";
  confidenceScore?: number;
  generatedAt?: string;
  internalLinksUsed?: string[];
  liveDataBundleId?: string;
  liveResearchUsed?: boolean;
  liveSourcesUsed: string[];
  scrapedSourcesUsed?: string[];
  apiSourcesUsed?: string[];
  manualSourcesUsed?: string[];
  contextLeakageCheck?: ContextLeakageCheckResult;
  qualityGateStatus?: string;
  matchEnrichmentUsed: boolean;
  matchId?: string;
  matchIntelligenceSnapshotUsed?: boolean;
  matchRecordUsed: boolean;
  manualOverrides?: ManualOverride[];
  missingFacts?: string[];
  missingContextFiles?: string[];
  missingSources: string[];
  negativeExamplesUsed?: string[];
  onlineResearchSnapshotUsed?: boolean;
  outputId?: string;
  outputType?: string;
  platform?: string;
  previousOutputFingerprintsChecked?: string[];
  qualitySamplesUsed?: string[];
  retrievedContextFiles: string[];
  selectedContentAngleUsed?: boolean;
  shepherdInterpretationUsed: boolean;
  sourceFactIdsUsed?: string[];
  sourceFreshnessStatus?: LiveSource["freshnessStatus"] | "mixed";
  sourceConflicts?: LiveDataConflict[];
  sourceUrlsUsed?: string[];
  variationGuardStatus?: "pass" | "revise" | "block";
  workflowStage?: string;
};

export type ResearchPurpose =
  | "match_intake"
  | "match_enrichment"
  | "shepherd_interpretation"
  | "btg_brief"
  | "btg_draft"
  | "atg_review"
  | "social_asset"
  | "qa_review"
  | "publishing"
  | "report";

export type LiveSource = {
  credibilityStatus: "high" | "medium" | "low" | "unknown";
  freshnessStatus: "fresh" | "acceptable" | "stale" | "unknown";
  notes: string;
  publishedAt?: string;
  publisher: string;
  retrievedAt: string;
  sourceId: string;
  sourceType: "official" | "data_provider" | "news" | "rss" | "sitemap" | "search_result" | "internal" | "user_provided";
  title: string;
  url: string;
  usedFor: string[];
};

export type SourceCandidate = {
  allowedToFetch: boolean;
  credibilityScore: number;
  discoveredFrom: "search" | "rss" | "sitemap" | "configured_provider" | "official_registry" | "manual";
  freshnessScore: number;
  matchRelevanceScore: number;
  paywalled: boolean;
  publisher: string;
  queryUsed: string;
  reasonSelected: string;
  requiresLogin: boolean;
  retrievedAt: string;
  robotsStatus: "allowed" | "disallowed" | "unknown";
  selectedForExtraction: boolean;
  sourceId: string;
  sourceType: "official" | "data_provider" | "news" | "rss" | "sitemap" | "search_result" | "manual";
  title: string;
  url: string;
};

export type ExtractedSourceFacts = {
  cards: string[];
  competition: string;
  confirmedLineups: string[];
  date: string;
  extraTime: boolean;
  factsConfidence: number;
  finalScore: string;
  fixture: string;
  goalscorers: string[];
  injuries: string[];
  keyEvents: string[];
  kickoffTime: string;
  managerQuotes: string[];
  matchStatus: string;
  penalties: boolean;
  predictedLineups: string[];
  recentForm: string[];
  round: string;
  sourceCandidateId: string;
  sourceSummary: string;
  suspensions: string[];
  tacticalNotes: string[];
  teamNews: string[];
  venue: string;
  facts: ExtractedFact[];
};

export type ExtractedFact = {
  confidence: number;
  field:
    | "fixture"
    | "date"
    | "kickoffTime"
    | "venue"
    | "competition"
    | "round"
    | "teamNews"
    | "injuries"
    | "suspensions"
    | "currentForm"
    | "tacticalNotes"
    | "managerQuotes"
    | "finalScore"
    | "goalscorers"
    | "cards"
    | "keyEvents"
    | "extraTime"
    | "penalties"
    | "matchStatus";
  freshness: LiveSource["freshnessStatus"];
  sourceId: string;
  team?: string;
  value: string;
};

export type EvidenceSnapshot = {
  approvedAt?: string;
  approvedByUser: boolean;
  canGenerateDraftOnlyOutput: boolean;
  canGeneratePublishableOutput: boolean;
  evidenceId: string;
  fixture: string;
  lastRefreshedAt: string;
  matchId: string;
  missingFacts: string[];
  shepherdSummary: {
    strongestSignal: string;
    marketView: string;
    modelView: string;
    valueGap: string;
    interpretation: string;
  };
  sourceConflicts: LiveDataConflict[];
  sourceSummaries: string[];
  sources: LiveSource[];
  status: "empty" | "draft_only" | "source_grounded" | "verified" | "blocked";
  extractedFacts: ExtractedFact[];
  teamContext: {
    teamA: {
      availabilityNotes: string[];
      confirmedNotes: string[];
      formNotes: string[];
      name: string;
      sourceBackedAngles: string[];
      uncertainNotes: string[];
    };
    teamB: {
      availabilityNotes: string[];
      confirmedNotes: string[];
      formNotes: string[];
      name: string;
      sourceBackedAngles: string[];
      uncertainNotes: string[];
    };
  };
  verifiedFacts: {
    competition: string;
    date: string;
    kickoffTime: string;
    round: string;
    teamA: string;
    teamB: string;
    venue: string;
  };
};

export type LiveDataConflict = {
  field: string;
  liveSourceValue: string;
  matchRecordValue: string;
  recommendedAction: "use_live_source" | "keep_match_record" | "mark_for_review";
};

export type LiveDataBundle = {
  bundleId: string;
  competition: string;
  confidence: number;
  conflicts: LiveDataConflict[];
  createdAt: string;
  fixture: string;
  liveData: {
    currentForm: string[];
    extraTime: boolean;
    finalScore: string;
    goalscorers: string[];
    injuries: string[];
    kickoffTime: string;
    matchEvents: string[];
    matchStatus: string;
    officialSquads: string[];
    penalties: boolean;
    suspensions: string[];
    teamNews: string[];
    venue: string;
  };
  matchId: string;
  missingFacts: string[];
  providerStatuses: Array<{ provider: string; status: "available" | "missing_key" | "failed"; note: string }>;
  researchPurpose: ResearchPurpose;
  round: string;
  evidenceSnapshot?: EvidenceSnapshot;
  evidenceSnapshotId?: string;
  sourceCandidates?: SourceCandidate[];
  sourceChecksNeeded: string[];
  sources: LiveSource[];
};

export type AIIntelligenceBrief = {
  aiProvider: "openai" | "deterministic";
  briefId: string;
  confidence: number;
  confirmedFacts: string[];
  createdAt: string;
  editorialAngles: string[];
  fixture: string;
  localisationNotes: string[];
  matchId: string;
  recommendedOutputDirection: string;
  responsibleLanguageNotes: string[];
  shepherdAngles: string[];
  sourceChecksStillNeeded: string[];
  sourceConflicts: LiveDataConflict[];
  teamNewsImplications: string[];
  formImplications?: string[];
  mainEditorialAngle?: string;
  tacticalImplications?: string[];
  whatCanBeClaimed?: string[];
  whatMustNotBeClaimed?: string[];
  uncertainFacts: string[];
  whatToAvoid: string[];
  workflowStage: ResearchPurpose;
};

export type ContextLeakageCheckResult = {
  leakedPhrases: string[];
  reason: string;
  status: "pass" | "revise" | "block";
};

export type ResearchCacheEntry = {
  cacheId: string;
  confidence: number;
  expiresAt: string;
  matchId: string;
  provider: string;
  query: string;
  researchPurpose: ResearchPurpose;
  result: LiveDataBundle;
  retrievedAt: string;
  sourceIds: string[];
};

export type ManualOverride = {
  field: string;
  liveValue: string;
  manualValue: string;
  overriddenAt: string;
  overriddenBy: string;
  reason: string;
};

export type SourceFact = {
  category:
    | "venue"
    | "kickoff"
    | "competition"
    | "round"
    | "match_status"
    | "team_news"
    | "injury"
    | "suspension"
    | "form"
    | "player_context"
    | "tactical_context"
    | "head_to_head"
    | "local_relevance"
    | "result"
    | "goalscorer"
    | "key_event";
  confidence: "high" | "medium" | "low";
  fact: string;
  factId: string;
  matchId: string;
  player?: string;
  publishedAt?: string;
  requiresHumanReview: boolean;
  retrievedAt: string;
  sourceName: string;
  sourceTier: 1 | 2 | 3 | 4;
  sourceUrl: string;
  team?: string;
  usedInOutputs: string[];
};

export type OnlineResearchSnapshot = {
  fixture: string;
  humanReviewRequired: boolean;
  localRelevance: SourceFact[];
  matchId: string;
  missingFacts: string[];
  playerNotes: { teamA: SourceFact[]; teamB: SourceFact[] };
  recentForm: { teamA: SourceFact[]; teamB: SourceFact[] };
  retrievedAt: string;
  searchQueriesUsed: string[];
  snapshotId: string;
  sourceFacts: SourceFact[];
  sourceMap?: SourceMap;
  sourceQualityScore: number;
  tacticalContext: { teamA: SourceFact[]; teamB: SourceFact[] };
  teamNews: { teamA: SourceFact[]; teamB: SourceFact[] };
  verifiedFacts: {
    competition?: SourceFact;
    finalScore?: SourceFact;
    kickoff?: SourceFact;
    matchStatus?: SourceFact;
    round?: SourceFact;
    venue?: SourceFact;
  };
};

export type MatchIntelligenceSnapshot = {
  contentAngles: {
    bettingIqLesson: string;
    communityQuestion: string;
    designAngle: string;
    localAngle: string;
    playerAngle: string;
    primaryAngle: string;
    secondaryAngle: string;
    socialHook: string;
    tacticalAngle: string;
  };
  competition: string;
  createdAt: string;
  factualGaps: string[];
  fixture: string;
  intelligenceScore: number;
  kickoff: string;
  localAudienceContext: {
    africanRelevance: string;
    communityConversationHook: string;
    culturalNotes: string[];
    nigerianRelevance: string;
  };
  matchId: string;
  matchSpecificTensions: string[];
  officialMatchFacts: {
    matchStatus?: string;
    sourceFactIds: string[];
    verifiedKickoff?: string;
    verifiedVenue?: string;
  };
  round: string;
  shepherdContext: {
    marketView: string;
    marketVsModelGap: string;
    plainEnglishRead: string;
    riskWarning: string;
    shepherdView: string;
    strongestSignal: string;
    uncertaintyNote: string;
    valueGapSummary: string;
  };
  sourceMap: SourceMap;
  snapshotId: string;
  teamContext: {
    teamA: MatchIntelligenceTeamContext;
    teamB: MatchIntelligenceTeamContext;
  };
  updatedAt: string;
  venue: string;
};

export type MatchIntelligenceTeamContext = {
  injuriesOrFitnessNotes: string[];
  keyPlayers: string[];
  name: string;
  recentFormSummary: string;
  sourceFactIds: string[];
  squadNews: string[];
  strengths: string[];
  tacticalIdentity: string;
  uncertaintyNotes: string[];
  vulnerabilities: string[];
};

export type ContentAngleCandidate = {
  angleId: string;
  angleType:
    | "favourite_pressure"
    | "draw_risk"
    | "african_storyline"
    | "superstar_showdown"
    | "tactical_control"
    | "transition_threat"
    | "underdog_resistance"
    | "market_vs_model_gap"
    | "knockout_pressure"
    | "host_nation_pressure"
    | "revenge_story"
    | "injury_uncertainty"
    | "post_match_lesson";
  confidence: number;
  evidence: string[];
  localAudiencePull: string;
  matchId: string;
  onlineSourceSupport: string;
  playerSupport: string;
  riskNote: string;
  shepherdSupport: string;
  shortDescription: string;
  tacticalSupport: string;
  title: string;
  uniquenessScore: number;
};

export type SelectedContentAngle = {
  approvedByUser: boolean;
  bettingIqLesson: string;
  communityAngle: string;
  createdAt: string;
  designAngle: string;
  matchId: string;
  primaryAngle: ContentAngleCandidate;
  reasonForSelection: string;
  rejectedAngles: ContentAngleCandidate[];
  secondaryAngle: ContentAngleCandidate;
  selectedAngleId: string;
  socialHook: string;
};

export type OutputFingerprint = {
  articleMoment?: "BTG" | "ATG";
  closingCTA: string;
  createdAt: string;
  fingerprintId: string;
  headline: string;
  hook: string;
  keyPhrases: string[];
  matchId: string;
  openingSentence: string;
  outputId: string;
  outputType: string;
  platform?: string;
  primaryAngle: string;
  secondaryAngle?: string;
  shepherdSignalUsed: string;
  structurePattern: string;
};

export type VariationGuardResult = {
  genericTeamSwapRisk: "low" | "medium" | "high";
  matchedPreviousOutputs: string[];
  recommendedVariationFixes: string[];
  repeatedAngles: string[];
  repeatedPhrases: string[];
  similarityScore: number;
  status: "pass" | "revise" | "block";
};

export type QualityGateResult = {
  canPublish?: boolean;
  canSave?: boolean;
  canSendToQA?: boolean;
  checks?: Record<string, unknown>;
  issues: string[];
  passed: boolean;
  score: number;
  severity?: number;
  shouldRegenerate: boolean;
  status?: "pass" | "revise" | "block";
  suggestedFixes: string[];
};

export type AssetComment = {
  assetId: string;
  body: string;
  commentId: string;
  createdAt: string;
  createdBy: string;
  matchId: string;
  updatedAt?: string;
};

export type WorkflowPublishingItem = {
  assignedTo?: string;
  assetId: string;
  contentType: string;
  createdAt: string;
  hubSpotStatus?: "not_connected" | "ready_for_sync" | "synced" | "sync_failed";
  matchId: string;
  notes?: string;
  platform: string;
  queueId: string;
  scheduledDate?: string;
  scheduledTime?: string;
  sourceMap?: SourceMap;
  status: "draft" | "ready" | "scheduled" | "published";
  timezone?: string;
  updatedAt: string;
};

export type AssetFolder = {
  articleExports: string[];
  assets: SocialAsset[];
  createdAt: string;
  folderId: string;
  folderName: string;
  matchId: string;
  updatedAt: string;
  xlsxExports: string[];
};

export type MatchReport = {
  articleStatus: string;
  assetCount: number;
  assetsByContentType: Record<string, number>;
  assetsByPlatform: Record<string, number>;
  averageArticleToAtomisedLabel: string;
  averageIntakeToArticleLabel: string;
  contextFilesUsed?: string[];
  createdAt: string;
  exportedFiles: number;
  matchIntelligenceApproved?: boolean;
  matchFoldersCreated: number;
  matchId: string;
  missingSourceChecks?: string[];
  notes: string[];
  onlineResearchCompleted?: boolean;
  outputFingerprintsStored?: number;
  publishingStatus: string;
  qaStatus: string;
  selectedContentAngle?: string;
  sourceUrlsUsed?: string[];
  totalAssetsCreated: number;
  updatedAt: string;
  variationStatus?: "pass" | "revise" | "block";
};

export type QAReviewResult = {
  assetId?: string;
  articleId?: string;
  checklist: Array<{ label: string; status: "pass" | "warning" | "fail"; note: string }>;
  createdAt: string;
  decision: "approve" | "revise";
  summary: string;
};

const storageKey = "betkulture.matchday-os.master.records";
const intakeDraftKey = "betkulture.matchday-os.match-intake.new";

function now() {
  return new Date().toISOString();
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function slugify(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function loadMatchRecords(): MatchRecord[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(storageKey) ?? "[]") as MatchRecord[];
  } catch {
    return [];
  }
}

export function saveMatchRecords(records: MatchRecord[]) {
  if (canUseStorage()) {
    window.localStorage.setItem(storageKey, JSON.stringify(records));
    window.dispatchEvent(new Event("betkulture-master-records-updated"));
  }

  return records;
}

export function createPreviewMatchId(userInput: MatchUserInput) {
  const date = userInput.matchDate.replaceAll("-", "");
  return `BK-MD-${date || "YYYYMMDD"}-${slugify(formatTeamName(userInput.teamA) || "TEAMA")}-${slugify(formatTeamName(userInput.teamB) || "TEAMB")}`;
}

export function checkDuplicateMatchId(matchId: string) {
  return loadMatchRecords().some((record) => record.matchId === matchId);
}

export function createFinalMatchId(userInput: MatchUserInput) {
  const baseId = createPreviewMatchId(userInput);
  let candidate = baseId;
  let suffix = 2;

  while (checkDuplicateMatchId(candidate)) {
    candidate = `${baseId}-${String(suffix).padStart(2, "0")}`;
    suffix += 1;
  }

  return candidate;
}

function tierFromScore(score: number): MatchRecord["aiEnrichment"]["priorityTier"] {
  if (score >= 85) return "S-tier";
  if (score >= 70) return "A-tier";
  if (score >= 50) return "B-tier";
  return "C-tier";
}

export function generateMatchRecordEnrichment(userInput: MatchUserInput): MatchRecord["aiEnrichment"] {
  const teamA = formatTeamName(userInput.teamA);
  const teamB = formatTeamName(userInput.teamB);
  const notes = `${userInput.tournament} ${userInput.round} ${userInput.targetGeo} ${userInput.optionalNotes ?? ""}`.toLowerCase();
  const audienceDemand = notes.includes("world cup") ? 23 : 17;
  const africanNigerianRelevance = /nigeria|ghana|kenya|africa|morocco|england|brazil/.test(notes) ? 22 : 15;
  const matchImportance = /final|semi|knockout|opener|group/.test(notes) ? 17 : 13;
  const contentOpportunity = userInput.targetGeo ? 17 : 12;
  const timingSeoValue = userInput.matchDate ? 8 : 5;
  const priorityScore = audienceDemand + africanNigerianRelevance + matchImportance + contentOpportunity + timingSeoValue;
  const fixture = `${teamA} vs ${teamB}`;
  const primaryKeyword = `${fixture} ${userInput.tournament} preview`;
  const primaryConcept = notes.includes("draw")
    ? "Draw Risk"
    : notes.includes("favourite")
      ? "Value vs Favourite Bias"
      : "Model Signal vs Public Perception";
  const secondaryConcept = primaryConcept === "Draw Risk" ? "Team News Impact" : "Probability vs Prediction";
  const selectedLinks = internalLinkLibrary.slice(0, 4).map((link) => ({
    ...link,
    reason: `${link.label} supports the ${primaryConcept.toLowerCase()} lesson for this match.`,
  }));

  return {
    africanNigerianRelevance:
      "This fixture can be framed for African and Nigerian readers through local conversation, diaspora interest, and football education.",
    audienceDemand:
      "Audience demand is strongest around recognisable teams, tournament timing, and shareable pre-match debate.",
    bettingIqConcept: primaryConcept,
    communityAngle:
      `${fixture} can become a responsible group-chat prompt around what could change the read.`,
    contentAngle:
      `${fixture}: match context, uncertainty, and the football signals that need confirmation before kickoff.`,
    designBriefDirection:
      "Use clean pitch-led visuals, team-neutral accents, clear hierarchy, and a responsible footer.",
    fixture,
    internalLinkTargets: selectedLinks,
    keyBattle:
      `${teamA}'s strongest game-state path against ${teamB}'s adjustment points should anchor the article, with team news checked before publication.`,
    matchNarrative:
      `${fixture} gives editors a clean matchday context story around ${userInput.tournament || "the competition"}, ${userInput.round || "the round"}, and what could shift before kickoff.`,
    modelQuestionToAnswer:
      `Does the Shepherd signal support the public read on ${fixture}, or does it point to a more cautious editorial angle?`,
    operatorProofNote:
      `${fixture} is useful for operator teams because it separates football context from outcome certainty and keeps responsible wording visible.`,
    primaryKeyword,
    previewMatchId: createPreviewMatchId(userInput),
    priorityScore,
    priorityTier: tierFromScore(priorityScore),
    reasoning: {
      audienceReason: "Recognisable match context creates useful pre-match demand without needing hype.",
      bettingIqReason: `${primaryConcept} helps turn the article into education rather than a prediction.`,
      contentAngleReason: "The angle keeps uncertainty visible and gives editors clear narrative direction.",
      priorityReason: "Score combines audience demand, local relevance, match importance, content opportunity, and timing.",
      relevanceReason: "The target geography gives the match a local publishing reason beyond the fixture itself.",
    },
    requiredSourceChecks: [
      "Fixture and kickoff confirmed",
      "Venue confirmed",
      "Team news checked close to publication",
      "Responsible note included",
      "No certainty-result language",
    ],
    editorNotes: [
      `Keep ${teamA} and ${teamB} framed through match context, not a result claim.`,
      `Use ${userInput.targetGeo || "the target audience"} as the local reader lens.`,
      "Check team news close to publication before strengthening any angle.",
    ],
    qualityWarnings: [
      "Do not turn the Shepherd signal into certainty language.",
      "Keep responsible wording visible in article and social outputs.",
    ],
    responsibleNote:
      "18+ only. No guarantees. This content is football intelligence for responsible context and risk education.",
    riskOrUncertaintyAngle:
      `The read can change if late team news, weather, tactical shape, or market overreaction alters the ${fixture} context.`,
    scoringBreakdown: {
      africanNigerianRelevance,
      audienceDemand,
      contentOpportunity,
      matchImportance,
      timingSeoValue,
    },
    secondaryBettingIqConcept: secondaryConcept,
    secondaryKeywords: [
      `${teamA} vs ${teamB} team news`,
      `${userInput.tournament} ${userInput.round} kickoff`,
      `${fixture} Betting IQ`,
    ],
    seoOpportunity:
      `${fixture} can target match preview, team news, kickoff context, and Betting IQ education around ${userInput.tournament || "the competition"}.`,
    shepherdDataNeeded:
      "Team A, draw, and Team B rows with CP, event outcome, model score, market score, value gap, total signal, outcome tag, and chance rating.",
    suggestedMetaDescription:
      `${fixture} preview with match context, team-news checks, Shepherd signals, and responsible Betting IQ education before kickoff.`,
    suggestedSeoTitle:
      `${fixture}: ${userInput.tournament || "Match"} Context, Team News and Betting IQ Read`,
    socialAngle:
      `Ask what would change the ${fixture} read after team news, rather than pushing a result claim.`,
    whatCouldChangeTheRead:
      "Confirmed lineups, injuries, first-half tempo, weather, travel context, and market movement can all change the editorial read.",
  };
}

export function generateMatchRecordWithLiveContext(userInput: MatchUserInput): MatchRecord["aiEnrichment"] {
  // MVP adapter: deterministic local enrichment now, live source enrichment can plug in here.
  return generateMatchRecordEnrichment(userInput);
}

export function createMatchAssetFolder(matchId: string, fixture?: string): AssetFolder {
  const timestamp = now();
  return {
    articleExports: [],
    assets: [],
    createdAt: timestamp,
    folderId: `folder-${matchId}`,
    folderName: `${matchId} - ${fixture ?? "Match"}`,
    matchId,
    updatedAt: timestamp,
    xlsxExports: [],
  };
}

export function saveMatchRecord(matchRecord: MatchRecord) {
  const records = loadMatchRecords();
  const next = [
    matchRecord,
    ...records.filter((record) => record.matchId !== matchRecord.matchId),
  ];
  saveMatchRecords(next);
  return matchRecord;
}

export function getMatchById(matchId: string) {
  return loadMatchRecords().find((record) => record.matchId === matchId);
}

export function updateMatchById(matchId: string, updates: Partial<MatchRecord>) {
  const record = getMatchById(matchId);
  if (!record) return undefined;
  const nextRecord = { ...record, ...updates, updatedAt: now() };
  saveMatchRecord(nextRecord);
  return nextRecord;
}

export function parseShepherdInput(rawInput: string): Array<Record<string, string>> {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const headers = lines[0].split(/[,\t]/).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(/[,\t]/).map((cell) => cell.trim());
    return Object.fromEntries(headers.map((header, index) => [header || `col${index + 1}`, cells[index] ?? ""]));
  });
}

export function parseShepherdSheet(rawInput: string) {
  return parseShepherdInput(rawInput);
}

export function extractFixturesFromShepherdRows(rows: Array<Record<string, string>>) {
  const fixtures = rows
    .map((row) => row.fixture ?? row.Fixture ?? row.match ?? row.Match ?? row.game ?? row.Game)
    .filter((fixture): fixture is string => Boolean(fixture?.trim()));

  return Array.from(new Set(fixtures));
}

export function matchSelectedFixtureToRows(selectedFixture: string, rows: Array<Record<string, string>>) {
  const needle = selectedFixture.trim().toLowerCase();
  if (!needle) return rows;

  return rows.filter((row) => {
    const fixture = row.fixture ?? row.Fixture ?? row.match ?? row.Match ?? "";
    return fixture.toLowerCase().includes(needle);
  });
}

export function mapShepherdRowsToOutcomes(
  rows: Array<Record<string, string>>,
  matchRecord: MatchRecord,
) {
  return rows.length > 0
    ? rows
    : [
        { outcome: matchRecord.userInput.teamA },
        { outcome: "Draw" },
        { outcome: matchRecord.userInput.teamB },
      ];
}

export function interpretShepherdRows(
  rows: Array<Record<string, string>>,
  matchRecord: MatchRecord,
) {
  return interpretShepherdData(matchRecord, mapShepherdRowsToOutcomes(rows, matchRecord));
}

export function saveShepherdInterpretation(
  matchId: string,
  interpretation: ShepherdInterpretationRecord,
) {
  return updateMatchById(matchId, {
    shepherdData: interpretation,
    status: "shepherd_interpreted",
  });
}

export function createShepherdXlsxInBackground(matchId: string) {
  return exportShepherdInterpretationToXlsx(matchId);
}

function numberFromRow(row: Record<string, string>, keys: string[]) {
  const found = keys.map((key) => row[key]).find(Boolean);
  const value = Number(String(found ?? "").replace("%", ""));
  return Number.isFinite(value) ? value : undefined;
}

export function interpretShepherdData(
  matchRecord: MatchRecord,
  parsedRows: Array<Record<string, string>>,
): ShepherdInterpretationRecord {
  const fixture = matchRecord.aiEnrichment.fixture;
  const fallbackRows: Array<Record<string, string>> = [
    { outcome: matchRecord.userInput.teamA },
    { outcome: "Draw" },
    { outcome: matchRecord.userInput.teamB },
  ];
  const rows: Array<Record<string, string>> = parsedRows.length > 0 ? parsedRows : fallbackRows;
  const interpretedRows = rows.slice(0, 12).map((row, index) => {
    const outcome = row.outcome ?? row.Outcome ?? row.Team ?? row.team ?? Object.values(row)[0] ?? "Outcome";
    const rowType = index === 1 || /draw/i.test(outcome) ? "draw" : index === 2 ? "teamB" : "teamA";
    const modelScore = numberFromRow(row, ["modelScore", "Model Score", "model", "Model"]) ?? 50 + index * 7;
    const marketScore = numberFromRow(row, ["marketScore", "Market Score", "market", "Market"]) ?? 45 + index * 5;
    const valueGap = modelScore - marketScore;
    const totalSignal = Math.round((modelScore + Math.max(valueGap, 0)) / 2);
    const chanceRating: ShepherdInterpretationRecord["interpretedRows"][number]["chanceRating"] =
      totalSignal >= 55 ? "HIGH CHANCE" : totalSignal >= 40 ? "MID CHANCE" : "LOW CHANCE";

    return {
      baselineProbability: numberFromRow(row, ["baselineProbability", "Baseline Probability"]),
      chanceRating,
      editorialAngle: `${fixture}: use ${outcome} as an educational angle, not a certainty claim.`,
      eventOutcomePercentage: numberFromRow(row, ["eventOutcomePercentage", "Event Outcome %", "event"]),
      interpretation:
        `Signal suggests ${outcome} deserves editorial attention, with the main warning that team news and match state can change the read.`,
      line: row.line ?? row.Line,
      marketScore,
      marketViewPercentage: numberFromRow(row, ["marketViewPercentage", "Market View %", "marketView"]),
      modelScore,
      outcomeTag: row.outcomeTag ?? row.Tag ?? chanceRating,
      riskNote: "This is football intelligence, not guarantees. Check against team news.",
      rowType: rowType as "teamA" | "draw" | "teamB",
      teamOrOutcome: outcome,
      totalSignal,
      valueGap,
    };
  });
  const sorted = [...interpretedRows].sort((a, b) => (b.totalSignal ?? 0) - (a.totalSignal ?? 0));
  const timestamp = now();

  return {
    createdAt: timestamp,
    interpretedRows,
    matchId: matchRecord.matchId,
    parsedRows,
    rawInput: "",
    summary: {
      articleUseNotes: [
        "Use Shepherd as an insight layer, not a raw data dump.",
        "Keep team-news caveats visible.",
      ],
      drawRisk:
        interpretedRows.find((row) => row.rowType === "draw")?.riskNote ??
        "Draw risk should remain visible until team news and game state are checked.",
      editorialTakeaways: sorted.slice(0, 3).map((row) => row.editorialAngle),
      publicMarketWarning:
        "Public market reads can overreact to reputation; explain uncertainty instead of certainty.",
      strongestSignal: sorted[0]?.teamOrOutcome ?? "Pending signal",
      weakestSignal: sorted.at(-1)?.teamOrOutcome ?? "Pending signal",
    },
    updatedAt: timestamp,
  };
}

export function exportShepherdInterpretationToXlsx(matchId: string) {
  const record = getMatchById(matchId);
  if (!record?.shepherdData) return undefined;
  const headers = [
    "Match ID",
    "Fixture",
    "Row Type",
    "Team/Outcome",
    "Event Outcome %",
    "Market View %",
    "Baseline Probability",
    "Model Score",
    "Market Score",
    "Value Gap",
    "Total Signal",
    "Line",
    "Outcome Tag",
    "Chance Rating",
    "Interpretation",
    "Editorial Angle",
    "Risk Note",
  ];
  const rows = record.shepherdData.interpretedRows.map((row) => [
    matchId,
    record.aiEnrichment.fixture,
    row.rowType,
    row.teamOrOutcome,
    row.eventOutcomePercentage ?? "",
    row.marketViewPercentage ?? "",
    row.baselineProbability ?? "",
    row.modelScore ?? "",
    row.marketScore ?? "",
    row.valueGap ?? "",
    row.totalSignal ?? "",
    row.line ?? "",
    row.outcomeTag ?? "",
    row.chanceRating,
    row.interpretation,
    row.editorialAngle,
    row.riskNote,
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8,${encodeURIComponent(csv)}`;
  const updatedShepherd = { ...record.shepherdData, xlsxExportUrl: url, updatedAt: now() };
  const folder = record.assetFolder ?? createMatchAssetFolder(matchId, record.aiEnrichment.fixture);
  updateMatchById(matchId, {
    assetFolder: { ...folder, updatedAt: now(), xlsxExports: [...folder.xlsxExports, url] },
    shepherdData: updatedShepherd,
  });
  return url;
}

export function runResponsibleLanguageCheck(content: string) {
  const risky = [
    "sure win",
    "banker",
    "fixed",
    "guaranteed",
    "lock",
    "must win",
    "cannot lose",
    "free money",
    "stake everything",
    "all in",
    "100% win",
  ];
  const found = risky.filter((phrase) => new RegExp(`\\b${phrase.replace(/\s+/g, "\\s+")}\\b`, "i").test(content));
  return {
    blockedForPublishing: found.length > 0,
    flaggedPhrases: found,
    safeAlternatives: [
      "This is a stronger signal, not a guarantee.",
      "This angle needs team-news confirmation.",
      "The read can change if the match context changes.",
      "Football intelligence, not guarantees.",
    ],
    scan: scanContent(content),
  };
}

export function runSeoArticleChecks(articleDraft: Omit<ArticleDraft, "seoChecks">): ArticleDraft["seoChecks"] {
  const allText = `${articleDraft.title}\n${articleDraft.metaDescription}\n${articleDraft.h1}\n${articleDraft.sections.map((section) => section.body).join("\n")}`;
  return {
    h1Present: articleDraft.h1.trim().length > 0,
    h2StructurePresent: articleDraft.sections.length >= 5,
    internalLinksPresent: articleDraft.internalLinks.length > 0,
    metaDescriptionLength:
      articleDraft.metaDescription.length >= 110 && articleDraft.metaDescription.length <= 170
        ? "good"
        : "needs_review",
    noGuaranteedLanguage: runResponsibleLanguageCheck(allText).flaggedPhrases.length === 0,
    readabilityStatus: allText.length > 900 ? "clear" : "needs_more_depth",
    responsibleNotePresent: /18\+|no guarantees|responsible|risk/i.test(allText),
    titleLength: articleDraft.title.length <= 70 ? "good" : "needs_review",
  };
}

export function generateArticleDraft(matchRecord: MatchRecord, shepherdData?: ShepherdInterpretationRecord): ArticleDraft {
  const fixture = matchRecord.aiEnrichment.fixture;
  const slug = normalSlug(`${fixture}-${matchRecord.userInput.tournament}-match-context`);
  const responsible = matchRecord.aiEnrichment.responsibleNote;
  const sections = [
    {
      id: "intro",
      heading: "Short Introduction",
      body: `${fixture} is best treated as match context, not a certainty story. The useful read is how ${matchRecord.aiEnrichment.contentAngle.toLowerCase()}`,
    },
    {
      id: "match-info",
      heading: "Match Info Table",
      body: `${matchRecord.userInput.tournament}, ${matchRecord.userInput.round}. Kickoff: ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}. Venue: ${matchRecord.userInput.venue}.`,
    },
    {
      id: "summary",
      heading: "Pre-Match Summary",
      body: matchRecord.aiEnrichment.audienceDemand,
    },
    {
      id: "key-battle",
      heading: "Key Battle",
      body: shepherdData?.matchSummary?.strongestSignal
        ? `${shepherdData.matchSummary.strongestSignal} is the strongest Shepherd signal. ${shepherdData.matchSummary.editorialLead} Check against team news before drafting.`
        : shepherdData?.summary.strongestSignal
        ? `${shepherdData.summary.strongestSignal} is the strongest Shepherd signal, but it still needs team-news confirmation.`
        : "The key battle should be framed around tempo, team news, and game-state changes.",
    },
    {
      id: "shepherd",
      heading: "Shepherd Match Angles",
      body: shepherdData?.organisedTableRows?.length
        ? shepherdData.organisedTableRows.map((row) => `${row.outcome}: ${row.interpretation}`).join("\n")
        : shepherdData?.summary.editorialTakeaways.join("\n") ?? "Shepherd interpretation is pending.",
    },
    {
      id: "angles",
      heading: "BetKulture Top Picks or Educational Market Angles",
      body: shepherdData?.matchSummary
        ? `${matchRecord.aiEnrichment.bettingIqConcept}: use ${shepherdData.matchSummary.strongestSignal} as an educational Shepherd angle, with ${shepherdData.matchSummary.mainValueGap} as context rather than a pick guarantee.`
        : `${matchRecord.aiEnrichment.bettingIqConcept}: this should be explained as educational football intelligence, not a pick guarantee.`,
    },
    {
      id: "change",
      heading: "What Could Change The Read?",
      body: shepherdData?.matchSummary
        ? `${shepherdData.matchSummary.articleUse} Team news, injuries, tactical rotation, weather, early tempo, and game state can all change the read.`
        : "Team news, injuries, tactical rotation, weather, early tempo, and game state can all change the read.",
    },
    {
      id: "lesson",
      heading: "Betting IQ Lesson",
      body: shepherdData?.matchSummary
        ? `${matchRecord.aiEnrichment.bettingIqConcept} helps readers compare Shepherd event outcome, market view, and value gap without turning any row into certainty.`
        : `${matchRecord.aiEnrichment.bettingIqConcept} helps readers separate probability thinking from outcome certainty.`,
    },
    {
      id: "responsible",
      heading: "Responsible Note",
      body: responsible,
    },
    {
      id: "links",
      heading: "Internal Link Placeholders",
      body: matchRecord.aiEnrichment.internalLinkTargets.map((link) => `${link.label}: ${link.url}`).join("\n"),
    },
  ];
  const baseDraft = {
    createdAt: now(),
    h1: `${fixture}: Match Context With Uncertainty Visible`,
    internalLinks: matchRecord.aiEnrichment.internalLinkTargets.map(({ label, url }) => ({ label, url })),
    matchId: matchRecord.matchId,
    metaDescription: `${fixture} preview with responsible football intelligence, Shepherd context, uncertainty, and a Betting IQ lesson for African audiences.`,
    qaWarnings: runResponsibleLanguageCheck(sections.map((section) => section.body).join("\n")).flaggedPhrases,
    sections,
    slug,
    status: "generated" as const,
    title: `${fixture}: Betting IQ Match Context Before Kickoff`,
    updatedAt: now(),
  };
  return {
    ...baseDraft,
    qualityScore: runArticleQualityPipeline(baseDraft, matchRecord, shepherdData).qualityScore,
    seoChecks: runSeoArticleChecks(baseDraft),
  };
}

export function generateArticleBrief(matchRecord: MatchRecord, shepherdData?: ShepherdInterpretationRecord): ArticleBrief {
  const draft = generateArticleDraft(matchRecord, shepherdData);
  const timestamp = now();
  const fixture = matchRecord.aiEnrichment.fixture;
  const tournamentKeyword = /world cup/i.test(matchRecord.userInput.tournament)
    ? "World Cup 2026 match analysis"
    : `${matchRecord.userInput.tournament} match analysis`;
  const primaryKeyword = `${fixture} match analysis`;
  const secondaryKeywords = [
    `${fixture} preview`,
    `${fixture} betting intelligence`,
    tournamentKeyword,
    "BetKulture match analysis",
    "Shepherd match angles",
    "football betting intelligence",
  ];
  const semanticKeywords = [
    "match context",
    "team news",
    "tactical battle",
    "probability vs prediction",
    "public perception",
    "value gap",
    "market view",
    "event outcome",
    "risk and uncertainty",
    "responsible football analysis",
  ];
  const shepherdRows = shepherdData?.organisedTableRows ?? [];
  const shepherdSummary = shepherdRows.length
    ? shepherdRows.map((row) => `${row.outcome}: event outcome ${row.eventOutcome}, market view ${row.marketView}, value gap ${row.valueGap}, signal ${row.signal}.`).join(" ")
    : shepherdData?.summary.editorialTakeaways.join(" ") ?? "Shepherd interpretation should be completed before final drafting.";
  const strongestSignal = shepherdData?.matchSummary?.strongestSignal ?? shepherdData?.summary.strongestSignal ?? "Review Shepherd signal";
  const highestMarketView = shepherdData?.matchSummary?.highestMarketView ?? "Review market view";
  const biggestValueGap = shepherdData?.matchSummary?.mainValueGap ?? "Review value gap";
  const factsToVerify = [
    "latest team news",
    "confirmed lineups",
    "injuries or suspensions",
    "venue and kickoff time",
  ];
  const outline = [
    "Short Introduction",
    "Match Info",
    "Pre-Match Summary",
    "Key Battle",
    "Shepherd Match Angles",
    "Educational Market Angles",
    "What Could Change The Read?",
    "Betting IQ Lesson",
    "Responsible Note",
    "Internal Link Placeholders",
  ];
  const sectionInstructions = outline.map((heading, index) => {
    const baseKeywords = [primaryKeyword, secondaryKeywords[index % secondaryKeywords.length], ...semanticKeywords.slice(index % 4, index % 4 + 2)];
    const shepherdReferences = heading === "Shepherd Match Angles"
      ? ["strongest signal", "event outcome percentage", "market view percentage", "value gap", "chance rating"]
      : heading === "Educational Market Angles" || heading === "Betting IQ Lesson"
      ? ["market view", "value gap", "probability vs prediction"]
      : heading === "What Could Change The Read?"
      ? ["risk notes", "team news", "match state"]
      : ["fixture", "match context"];
    const purposeByHeading: Record<string, string> = {
      "Short Introduction": `Introduce ${fixture} as a football intelligence read with uncertainty visible.`,
      "Match Info": "Give readers the factual match frame before any interpretation.",
      "Pre-Match Summary": "Explain why this fixture matters for the target audience and content plan.",
      "Key Battle": "Translate the main tactical or perception battle into plain football language.",
      "Shepherd Match Angles": "Explain what the Shepherd interpretation suggests without presenting it as certainty.",
      "Educational Market Angles": "Show how market view, event outcome, and value gap can teach probability thinking.",
      "What Could Change The Read?": "List the match-context variables that could alter the interpretation.",
      "Betting IQ Lesson": "Teach the reader how to separate a signal from a prediction.",
      "Responsible Note": "Close with responsible-use language and no-guarantee framing.",
      "Internal Link Placeholders": "Give editors internal link targets for CMS placement.",
    };

    return {
      factsToVerify,
      heading,
      keywordsToUse: Array.from(new Set(baseKeywords)),
      purpose: purposeByHeading[heading],
      shepherdDataToReference: shepherdReferences,
      suggestedWordCount: heading === "Shepherd Match Angles" ? 130 : heading === "Short Introduction" ? 70 : 85,
      toneGuidance: "Clear, football-native, analytical, and responsible. No tipster energy.",
      writingInstructions:
        heading === "Shepherd Match Angles"
          ? `Use the organised Shepherd table for ${fixture}. Explain that ${strongestSignal} is the strongest signal, compare it with highest market view (${highestMarketView}), and use ${biggestValueGap} as an editorial angle. Keep the language educational. Avoid saying the signal predicts the result. Mention team news and match state as factors that can change the reading.`
          : `Write this section for ${fixture} using the saved match record, target geo ${matchRecord.userInput.targetGeo}, and BetKulture responsible tone. Keep the copy specific to ${matchRecord.userInput.teamA} vs ${matchRecord.userInput.teamB}, avoid generic filler, and mark any unverified facts as source checks.`,
    };
  });

  return {
    articleType: "BTG",
    atomiserNotes: [
      `Turn the Shepherd angle (${strongestSignal}) into platform-native assets.`,
      "Keep responsible wording visible in short-form outputs.",
      `Use ${fixture} and the main value gap (${biggestValueGap}) as the content hook where suitable.`,
    ],
    audienceAngle: matchRecord.aiEnrichment.africanNigerianRelevance,
    bettingIqConcept: matchRecord.aiEnrichment.bettingIqConcept,
    biggestValueGap,
    briefId: `brief-${matchRecord.matchId}`,
    contentAngle: matchRecord.aiEnrichment.contentAngle,
    createdAt: timestamp,
    educationalMarketAngles: `${matchRecord.aiEnrichment.bettingIqConcept} should be framed as football education and context.`,
    editorNotes: [
      "Keep BTG and ATG framing separate.",
      "Translate Shepherd signals into plain football language.",
      "Keep uncertainty visible and check team news before final approval.",
      ...(shepherdData?.matchSummary
        ? [
            `Use the organised Shepherd table: strongest signal ${shepherdData.matchSummary.strongestSignal}, highest market view ${shepherdData.matchSummary.highestMarketView}, main gap ${shepherdData.matchSummary.mainValueGap}.`,
          ]
        : []),
    ],
    externalSourceChecks: [
      ...factsToVerify,
      ...matchRecord.aiEnrichment.requiredSourceChecks,
    ],
    fixture,
    h1: draft.h1,
    highestMarketView,
    internalLinkTargets: matchRecord.aiEnrichment.internalLinkTargets,
    keyBattle: draft.sections.find((section) => section.id === "key-battle")?.body ?? "",
    keyBattleGuidance: draft.sections.find((section) => section.id === "key-battle")?.body ?? "",
    keyDataPoints: [
      `Strongest Shepherd signal: ${strongestSignal}`,
      `Highest market view: ${highestMarketView}`,
      `Biggest value gap: ${biggestValueGap}`,
      ...shepherdRows.map((row) => `${row.outcome}: ${row.eventOutcome} event outcome, ${row.marketView} market view, ${row.valueGap} gap`),
    ],
    matchId: matchRecord.matchId,
    matchContext: `${fixture} in ${matchRecord.userInput.tournament}, ${matchRecord.userInput.round}. Kickoff ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime} at ${matchRecord.userInput.venue}.`,
    matchInfo: draft.sections.find((section) => section.id === "match-info")?.body ?? "",
    metaDescription: draft.metaDescription,
    nigerianAfricanRelevance: matchRecord.aiEnrichment.africanNigerianRelevance,
    preMatchSummaryGuidance: draft.sections.find((section) => section.id === "summary")?.body ?? "",
    primaryKeyword,
    qualityChecks: [
      "Keywords are fixture-specific.",
      "Shepherd organised table is referenced.",
      "Responsible guidance is present.",
      "No betting execution or guarantee language.",
    ],
    qualityWarnings: runArticleQualityPipeline(draft, matchRecord, shepherdData).recommendedActions,
    recommendedOutline: draft.sections.map((section) => section.heading),
    responsibleLanguageGuidance: matchRecord.aiEnrichment.responsibleNote,
    searchIntent: `Readers want a responsible ${fixture} preview that explains match context, Shepherd signals, market perception, and what could change the read before kickoff.`,
    sectionInstructions,
    semanticKeywords,
    secondaryKeywords,
    seoChecks: draft.seoChecks,
    seoTitle: draft.title,
    shepherdSummary,
    shepherdMatchAngles: shepherdRows.length ? shepherdRows.map((row) => row.editorialAngle) : shepherdData?.summary.editorialTakeaways ?? [],
    sourceChecks: [
      ...matchRecord.aiEnrichment.requiredSourceChecks,
      ...(shepherdData?.mappingWarnings ?? []),
      ...(shepherdData?.matchSummary ? [`Review Shepherd summary for ${shepherdData.matchSummary.fixture} before publishing.`] : []),
    ],
    strongestSignal,
    suggestedOutline: outline,
    teamContext: `${matchRecord.userInput.teamA} and ${matchRecord.userInput.teamB} should be discussed through current team news, tactical setup, and match state rather than reputation alone.`,
    updatedAt: timestamp,
    urlSlug: draft.slug,
    whatToAvoid: [
      "Certainty-result language.",
      "Betslip, stake, or sportsbook execution prompts.",
      "Generic fixture copy that could apply to any match.",
      "Repeating the same Shepherd sentence across rows.",
      "Hard-coded or irrelevant match names.",
    ],
    whatCouldChangeTheRead: draft.sections.find((section) => section.id === "change")?.body ?? "",
    writingStyleNotes: [
      "Human, football-native, concise but useful.",
      "Explain uncertainty clearly.",
      "Use data as context, not as a prediction guarantee.",
      "Write for readers who want to understand the match, not be pressured into action.",
    ],
  };
}

export function runArticleQualityPipeline(
  articleDraft: Omit<ArticleDraft, "seoChecks"> | ArticleDraft,
  matchRecord: MatchRecord,
  shepherdData?: ShepherdInterpretationRecord,
) {
  const body = `${articleDraft.title}\n${articleDraft.metaDescription}\n${articleDraft.sections
    .map((section) => `${section.heading}\n${section.body}`)
    .join("\n\n")}\n${matchRecord.aiEnrichment.responsibleNote}`;
  const scan = scanContent(body);
  const shepherdSignal = shepherdData?.summary.strongestSignal ? 10 : 0;
  const score = Math.max(
    0,
    100 -
      scan.blockedPhrases.length * 25 -
      scan.pressureCtas.length * 20 -
      scan.missingResponsibleSignals.length * 8 +
      shepherdSignal,
  );

  return {
    guardrails: scan,
    qualityScore: Math.min(100, score),
    recommendedActions: [
      ...(scan.blockedPhrases.length ? ["Replace certainty language with cautious wording."] : []),
      ...(scan.missingResponsibleSignals.length ? ["Add visible responsible-use wording."] : []),
      "Keep BTG and ATG framing separate.",
      "Check Shepherd angle against team news before publishing.",
    ],
  };
}

export function saveEditedArticle(matchId: string, article: EditedArticle) {
  return updateMatchById(matchId, {
    editedArticle: { ...article, updatedAt: now() },
    status: "article_saved",
  });
}

export function saveArticleVersion(matchId: string, article: EditedArticle) {
  const version = {
    contentHtml: article.contentHtml,
    savedAt: now(),
    versionId: `version-${Date.now()}`,
  };
  return saveEditedArticle(matchId, {
    ...article,
    savedVersions: [version, ...article.savedVersions],
  });
}

export function exportArticleToDocx(matchId: string) {
  const record = getMatchById(matchId);
  const article = record?.editedArticle;
  if (!record || !article) return undefined;
  const html = `<html><body><h1>${article.title}</h1>${article.contentHtml}<p>${record.aiEnrichment.responsibleNote}</p></body></html>`;
  const url = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;charset=utf-8,${encodeURIComponent(html)}`;
  const folder = record.assetFolder ?? createMatchAssetFolder(matchId, record.aiEnrichment.fixture);
  updateMatchById(matchId, {
    assetFolder: { ...folder, articleExports: [...folder.articleExports, url], updatedAt: now() },
    editedArticle: { ...article, docExportUrl: url, updatedAt: now() },
  });
  return url;
}

export function importArticleForAtomiser(matchId: string) {
  const record = getMatchById(matchId);
  if (!record) return undefined;
  return (
    record.editedArticle ?? (record.articleDraft
      ? {
          contentHtml: record.articleDraft.sections.map((section) => `<h2>${section.heading}</h2><p>${section.body}</p>`).join(""),
          contentText: record.articleDraft.sections.map((section) => `${section.heading}\n${section.body}`).join("\n\n"),
          matchId,
          metaDescription: record.articleDraft.metaDescription,
          savedVersions: [],
          slug: record.articleDraft.slug,
          title: record.articleDraft.title,
          updatedAt: now(),
        }
      : undefined)
  );
}

export function atomiseArticleForPlatform(
  matchRecord: MatchRecord,
  shepherdData: ShepherdInterpretationRecord | undefined,
  article: EditedArticle,
  platform: SocialAsset["platform"],
  contentType: SocialAsset["contentType"],
  versionCount: number,
  tone: string,
) {
  const fixture = matchRecord.aiEnrichment.fixture;
  const sourceSignal = shepherdData?.summary.strongestSignal ?? matchRecord.aiEnrichment.bettingIqConcept;
  return Array.from({ length: Math.max(1, versionCount) }, (_, index): SocialAsset => {
    const versionNumber = index + 1;
    const base = `${fixture}: ${sourceSignal}. This is football intelligence, not guarantees.`;
    const assetId = `asset-${matchRecord.matchId}-${platform.toLowerCase()}-${contentType}-${Date.now()}-${versionNumber}`;
    const responsible = matchRecord.aiEnrichment.responsibleNote;
    const common = {
      assetId,
      contentType,
      createdAt: now(),
      folderId: matchRecord.assetFolder?.folderId ?? `folder-${matchRecord.matchId}`,
      matchId: matchRecord.matchId,
      platform,
      qaStatus: "unchecked" as const,
      selectedForQueue: false,
      title: `${fixture} ${platform} ${contentType} v${versionNumber}`,
      updatedAt: now(),
      versionNumber,
    };

    if (contentType === "carousel") {
      return {
        ...common,
        body: `${base}\n${responsible}`,
        slides: [
          { body: fixture, headline: "Match context", slideNumber: 1, visualDirection: "Clean fixture title" },
          { body: sourceSignal, headline: "Signal to watch", slideNumber: 2, visualDirection: "One strong stat-style card" },
          { body: "Team news can change the read.", headline: "What changes it", slideNumber: 3, visualDirection: "Caution card" },
          { body: responsible, headline: "Responsible note", slideNumber: 4, visualDirection: "Footer-led slide" },
        ],
      };
    }

    if (contentType === "video_script") {
      return {
        ...common,
        body: `${base}\nHook: ${fixture} is not a certainty story.\n${responsible}`,
        script: {
          CTA: "Read the full context before kickoff.",
          hook: `${fixture} is not a certainty story.`,
          onScreenText: ["Context", "Signal", "Risk note", "No guarantees"],
          sceneBeats: ["Open with fixture", "Explain signal", "Name what could change", "Close responsibly"],
          visualDirection: "Fast football-native cuts with simple captions.",
          voiceover: `${base} The read can change if match context changes. ${responsible}`,
        },
      };
    }

    if (contentType === "graphics_guide" || contentType === "infographic_brief" || contentType === "flyer_copy") {
      return {
        ...common,
        body: `${base}\nGraphic should include match angle, change factors, and responsible footer.`,
        graphicsGuide: {
          altText: `${fixture} match context graphic with responsible note.`,
          assetType: contentType,
          canvaFigmaPrompt: `Create a clean BetKulture ${platform} graphic for ${fixture} with no gambling hype.`,
          canvasSize: platform === "Instagram" ? "1080x1350" : "1200x675",
          colourMode: "deep green, white, mint accent",
          headline: fixture,
          iconDirection: "Simple football and signal icons.",
          imageDirection: "Team-neutral pitch texture or stadium detail.",
          layoutDirection: "Headline, signal, what could change, footer.",
          supportingText: base,
          visualHierarchy: "Fixture first, signal second, responsible note always visible.",
        },
      };
    }

    return {
      ...common,
      body:
        platform === "LinkedIn"
          ? `${fixture} is a useful operator content workflow example: one approved match article can become safe multi-platform assets. ${responsible}`
          : `${base}\nTone: ${tone}.\nCTA: Read the full match context.\n${responsible}`,
    };
  });
}

export function runSocialAssetQualityPipeline(
  asset: SocialAsset,
  platform: SocialAsset["platform"] = asset.platform,
  contentType: SocialAsset["contentType"] = asset.contentType,
) {
  const requiredResponsible = "18+ only. No guarantees. Use for football insight and risk education, not certainty.";
  const body = /18\+|no guarantees|responsible|risk/i.test(asset.body)
    ? asset.body
    : `${asset.body}\n\n${requiredResponsible}`;
  const scan = scanContent(body);

  return {
    asset: {
      ...asset,
      body,
      contentType,
      platform,
      updatedAt: now(),
    },
    guardrails: scan,
    readyForQa: scan.status !== "fail",
  };
}

export function runQAReview(asset: SocialAsset): QAReviewResult {
  const scan = scanContent(asset.body);
  const failed = scan.blockedPhrases.length > 0 || scan.pressureCtas.length > 0;
  const warning = scan.missingResponsibleSignals.length > 0;

  return {
    assetId: asset.assetId,
    checklist: [
      {
        label: "Certainty Language",
        note: failed ? "Blocked certainty or pressure wording was detected." : "No blocked certainty language found.",
        status: failed ? "fail" : "pass",
      },
      {
        label: "Responsible Note",
        note: warning ? "Responsible wording needs to be made visible." : "Responsible wording is visible.",
        status: warning ? "warning" : "pass",
      },
      {
        label: "No Pressure CTA",
        note: scan.pressureCtas.length ? "Remove pressure CTA language." : "No pressure CTA detected.",
        status: scan.pressureCtas.length ? "fail" : "pass",
      },
    ],
    createdAt: now(),
    decision: failed ? "revise" : "approve",
    summary: failed
      ? "Asset needs revision before publishing queue."
      : "Asset can move through the safe publishing workflow.",
  };
}

export function approveAssetForPublishing(assetId: string) {
  const updated = updateSocialAsset(assetId, { qaStatus: "passed" });
  sendAssetsToPublishingQueue([assetId]);
  return updated;
}

export function saveSocialAsset(matchId: string, asset: SocialAsset) {
  const record = getMatchById(matchId);
  if (!record) return undefined;
  const assets = [asset, ...(record.socialAssets ?? []).filter((item) => item.assetId !== asset.assetId)];
  const folder = record.assetFolder ?? createMatchAssetFolder(matchId, record.aiEnrichment.fixture);
  return updateMatchById(matchId, {
    assetFolder: { ...folder, assets, updatedAt: now() },
    socialAssets: assets,
    status: "atomised",
  });
}

export function updateSocialAsset(assetId: string, updates: Partial<SocialAsset>) {
  const record = loadMatchRecords().find((item) => item.socialAssets?.some((asset) => asset.assetId === assetId));
  if (!record) return undefined;
  const assets = (record.socialAssets ?? []).map((asset) =>
    asset.assetId === assetId ? { ...asset, ...updates, updatedAt: now() } : asset,
  );
  return updateMatchById(record.matchId, {
    assetFolder: record.assetFolder ? { ...record.assetFolder, assets, updatedAt: now() } : undefined,
    socialAssets: assets,
  });
}

export function deleteSocialAsset(assetId: string) {
  const record = loadMatchRecords().find((item) => item.socialAssets?.some((asset) => asset.assetId === assetId));
  if (!record) return undefined;
  const assets = (record.socialAssets ?? []).filter((asset) => asset.assetId !== assetId);
  const publishingItems = (record.publishingItems ?? []).filter((item) => item.assetId !== assetId);
  return updateMatchById(record.matchId, {
    assetFolder: record.assetFolder ? { ...record.assetFolder, assets, updatedAt: now() } : record.assetFolder,
    publishingItems,
    socialAssets: assets,
  });
}

export function saveAssetsToLibrary(assetIds: string[]) {
  const records = loadMatchRecords();
  const updatedRecords = records.map((record) => {
    const assets = (record.socialAssets ?? []).map((asset) =>
      assetIds.includes(asset.assetId) ? { ...asset, qaStatus: "passed" as const, updatedAt: now() } : asset,
    );
    return { ...record, assetFolder: record.assetFolder ? { ...record.assetFolder, assets } : record.assetFolder, socialAssets: assets, updatedAt: now() };
  });
  saveMatchRecords(updatedRecords);
  return updatedRecords;
}

export function sendAssetsToPublishingQueue(assetIds: string[]) {
  const records = loadMatchRecords();
  const updatedRecords = records.map((record) => {
    const selected = (record.socialAssets ?? []).filter((asset) =>
      assetIds.includes(asset.assetId) &&
      Boolean(asset.sourceMap?.liveResearchUsed) &&
      Boolean(asset.sourceMap?.aiIntelligenceBriefUsed) &&
      asset.sourceMap?.sourceFreshnessStatus !== "stale" &&
      !(asset.sourceMap?.sourceConflicts?.length) &&
      asset.qualityGate?.canPublish !== false &&
      asset.qualityGate?.status !== "block" &&
      asset.sourceMap &&
      asset.sourceMap.variationGuardStatus !== "block",
    );
    if (selected.length === 0) return record;
    const existing = record.publishingItems ?? [];
    const nextItems = [
      ...selected.map((asset): WorkflowPublishingItem => ({
        assignedTo: "Admin Desk",
        assetId: asset.assetId,
        contentType: asset.contentType,
        createdAt: now(),
        hubSpotStatus: "ready_for_sync",
        matchId: record.matchId,
        notes: "",
        platform: asset.platform,
        queueId: `queue-${asset.assetId}`,
        sourceMap: asset.sourceMap,
        status: "ready",
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        updatedAt: now(),
      })),
      ...existing.filter((item) => !assetIds.includes(item.assetId)),
    ];
    return { ...record, publishingItems: nextItems, status: "queued" as const, updatedAt: now() };
  });
  saveMatchRecords(updatedRecords);
  return updatedRecords;
}

export function getAssetsByMatchId(matchId: string) {
  return getMatchById(matchId)?.socialAssets ?? [];
}

export function getPublishingItemsByMatchId(matchId: string) {
  return getMatchById(matchId)?.publishingItems ?? [];
}

export function generateMatchReport(matchId: string) {
  const record = getMatchById(matchId);
  if (!record) return undefined;
  const assets = record.socialAssets ?? [];
  const publishingItems = record.publishingItems ?? [];
  const sourceMaps = [
    record.aiEnrichment.sourceMap,
    record.articleBrief?.sourceMap,
    record.articleDraft?.sourceMap,
    record.articleSourceObject?.sourceMap,
    ...assets.map((asset) => asset.sourceMap),
  ].filter(Boolean);
  const report: MatchReport = {
    articleStatus: record.editedArticle ? "edited" : record.articleDraft?.status ?? "not_started",
    assetCount: assets.length,
    assetsByContentType: countBy(assets.map((asset) => asset.contentType)),
    assetsByPlatform: countBy(assets.map((asset) => asset.platform)),
    averageArticleToAtomisedLabel: record.articleDraft && assets.length > 0 ? "Completed in session" : "Not enough workflow data",
    averageIntakeToArticleLabel: record.articleDraft ? "Completed in session" : "Not enough workflow data",
    contextFilesUsed: Array.from(new Set(sourceMaps.flatMap((sourceMap) => sourceMap?.retrievedContextFiles ?? sourceMap?.contextFilesUsed ?? []))),
    createdAt: now(),
    exportedFiles: (record.assetFolder?.articleExports.length ?? 0) + (record.assetFolder?.xlsxExports.length ?? 0),
    matchIntelligenceApproved: Boolean(record.matchIntelligenceSnapshot),
    matchFoldersCreated: record.assetFolder ? 1 : 0,
    matchId,
    missingSourceChecks: Array.from(new Set([
      ...(record.matchIntelligenceSnapshot?.factualGaps ?? record.onlineResearchSnapshot?.missingFacts ?? []),
      ...(record.liveDataBundles?.flatMap((bundle) => bundle.missingFacts) ?? []),
      ...sourceMaps.flatMap((sourceMap) => sourceMap?.missingFacts ?? []),
    ])),
    notes: [
      record.aiEnrichment.operatorProofNote,
      record.onlineResearchSnapshot ? "Online/source research snapshot completed." : "Online/source research snapshot missing.",
      record.liveDataBundles?.length ? `${record.liveDataBundles.length} live source bundle(s) stored.` : "Live source bundle missing.",
      record.aiIntelligenceBriefs?.length ? `${record.aiIntelligenceBriefs.length} AI intelligence brief(s) stored.` : "AI intelligence brief missing.",
      record.matchIntelligenceSnapshot ? `Intelligence score: ${Math.round(record.matchIntelligenceSnapshot.intelligenceScore)}` : "Match intelligence snapshot missing.",
      record.selectedContentAngle ? `Selected angle: ${record.selectedContentAngle.primaryAngle.title}` : "Selected content angle missing.",
      `${record.outputFingerprints?.length ?? 0} output fingerprints stored.`,
      "Production metrics only. No engagement, ROI, profit, or conversion tracking.",
    ],
    onlineResearchCompleted: Boolean(record.onlineResearchSnapshot || record.liveDataBundles?.length),
    outputFingerprintsStored: record.outputFingerprints?.length ?? 0,
    publishingStatus: publishingItems[0]?.status ?? "not_queued",
    qaStatus: assets.some((asset) => asset.qaStatus === "needs_revision") ? "needs_revision" : "production_review",
    selectedContentAngle: record.selectedContentAngle?.primaryAngle.title,
    sourceUrlsUsed: Array.from(new Set(sourceMaps.flatMap((sourceMap) => sourceMap?.sourceUrlsUsed ?? []))),
    totalAssetsCreated: assets.length,
    updatedAt: now(),
    variationStatus: sourceMaps.some((sourceMap) => sourceMap?.variationGuardStatus === "block") ? "block" : sourceMaps.some((sourceMap) => sourceMap?.variationGuardStatus === "revise") ? "revise" : "pass",
  };
  updateMatchById(matchId, { report, status: "reported" });
  return report;
}

export function exportReportSummary(dateRange = "current-session") {
  const records = loadMatchRecords();
  const rows = [
    ["Date range", dateRange],
    ["Total matches created", String(records.length)],
    [
      "Total assets generated",
      String(records.reduce((sum, record) => sum + (record.socialAssets?.length ?? 0), 0)),
    ],
    [
      "Match folders created",
      String(records.filter((record) => Boolean(record.assetFolder)).length),
    ],
    [
      "Exports created",
      String(
        records.reduce(
          (sum, record) =>
            sum +
            (record.assetFolder?.articleExports.length ?? 0) +
            (record.assetFolder?.xlsxExports.length ?? 0),
          0,
        ),
      ),
    ],
  ];

  return `data:text/csv;charset=utf-8,${encodeURIComponent(
    rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n"),
  )}`;
}

export function loadMatchIntakeDraft() {
  if (!canUseStorage()) return undefined;
  const stored = window.localStorage.getItem(intakeDraftKey);
  return stored ? (JSON.parse(stored) as MatchUserInput) : undefined;
}

export function saveMatchIntakeDraft(input: MatchUserInput) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(intakeDraftKey, JSON.stringify(input));
}

export function clearMatchIntakeDraft() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(intakeDraftKey);
}

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

export function createInitialMatchRecord(userInput: MatchUserInput, aiEnrichment: MatchRecord["aiEnrichment"]) {
  const matchId = createFinalMatchId(userInput);
  const timestamp = now();
  return {
    aiEnrichment: { ...aiEnrichment, previewMatchId: matchId },
    assetFolder: createMatchAssetFolder(matchId, aiEnrichment.fixture),
    createdAt: timestamp,
    matchId,
    previewMatchId: aiEnrichment.previewMatchId,
    status: "intake_saved" as const,
    updatedAt: timestamp,
    userInput,
  } satisfies MatchRecord;
}

export { bettingIqConceptTaxonomy, internalLinkLibrary };
