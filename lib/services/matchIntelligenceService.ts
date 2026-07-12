import {
  createPreviewMatchId,
  generateMatchRecordWithLiveContext,
  getMatchById,
  loadMatchRecords,
  updateMatchById,
  type MatchIntelligenceSnapshot,
  type MatchRecord,
  type SourceMap,
  type MatchUserInput,
} from "@/lib/masterWorkflow";
import { formatTeamName } from "@/lib/formatting";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";
import { sportsDataService, type NeutralSportsContext } from "@/lib/services/sportsDataService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { onlineResearchService } from "@/lib/services/onlineResearchService";
import { localRelevanceScorer } from "@/lib/services/localRelevanceScorer";
import { shepherdAngleMapper } from "@/lib/services/shepherdAngleMapper";
import { factualGapService } from "@/lib/services/factualGapService";
import { angleSelectionService } from "@/lib/services/angleSelectionService";

export function runMatchIntelligenceEngine(
  formData: MatchUserInput,
  retrievedContext: ContextDocument[] = contextRetrievalService.loadQualitySamplesForStage("match_enrichment", "match_enrichment"),
  sportsData: NeutralSportsContext = sportsDataService.fetchFixtures(),
) {
  const sourceMap: SourceMap = {
    articleBriefUsed: false,
    articleSourceObjectUsed: false,
    confidence: retrievedContext.length ? "medium" : "low",
    liveSourcesUsed: sportsData.status === "available" ? ["neutral-sports-data"] : [],
    matchEnrichmentUsed: true,
    matchRecordUsed: true,
    missingSources: [
      ...(retrievedContext.length ? [] : ["retrieved context"]),
      ...(sportsData.status === "available" ? [] : ["neutral sports data"]),
    ],
    qualitySamplesUsed: retrievedContext
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: retrievedContext.map((document) => document.path),
    shepherdInterpretationUsed: false,
  };
  const base = generateMatchRecordWithLiveContext(formData);
  const enrichment = {
    ...base,
    requiredSourceChecks: [...base.requiredSourceChecks, ...sportsData.sourceCheckWarnings],
    sourceMap,
  };
  const qualityGate = qualityGateService.gradeOutputWithRubric(
    `${enrichment.fixture}\n${enrichment.contentAngle}\n${enrichment.keyBattle}\n${enrichment.seoOpportunity}`,
    sourceMap,
  );

  return {
    enrichment: { ...enrichment, qualityGate },
    fixture: enrichment.fixture,
    matchIdPreview: createPreviewMatchId(formData),
    normalisedTeams: {
      teamA: formatTeamName(formData.teamA),
      teamB: formatTeamName(formData.teamB),
    },
  };
}

function now() {
  return new Date().toISOString();
}

function teamContext(matchRecord: MatchRecord, side: "teamA" | "teamB", sourceFactIds: string[]) {
  const teamName = matchRecord.userInput[side];
  return {
    injuriesOrFitnessNotes: ["Only state injuries or fitness notes when supported by trusted sources."],
    keyPlayers: [],
    name: teamName,
    recentFormSummary: "Recent form needs a trusted source before it can be stated as fact.",
    sourceFactIds,
    squadNews: ["Check official or trusted team news close to publication."],
    strengths: [side === "teamA" ? matchRecord.aiEnrichment.keyBattle : matchRecord.aiEnrichment.riskOrUncertaintyAngle],
    tacticalIdentity: `${teamName} should be framed through the verified match context and the Shepherd read, not generic reputation.`,
    uncertaintyNotes: ["Lineups, fitness, tactical shape, and early match state can change the read."],
    vulnerabilities: ["Unverified tactical or player claims should stay as source checks."],
  };
}

export function buildMatchIntelligenceSnapshot(matchRecord: MatchRecord): MatchIntelligenceSnapshot {
  const research = onlineResearchService.getOrCreateOnlineResearchSnapshot(matchRecord);
  const shepherdContext = shepherdAngleMapper.mapShepherdAngle(matchRecord);
  const localScore = localRelevanceScorer.scoreLocalRelevance(matchRecord, research);
  const factualGaps = Array.from(new Set([...research.missingFacts, ...factualGapService.detectFactualGaps({ ...matchRecord, onlineResearchSnapshot: research, sourceFacts: research.sourceFacts })]));
  const sourceFactIds = research.sourceFacts.map((fact) => fact.factId);
  const sourceUrls = research.sourceFacts.map((fact) => fact.sourceUrl);
  const sourceMap: SourceMap = {
    articleBriefUsed: false,
    articleSourceObjectUsed: false,
    confidence: research.sourceQualityScore > 72 ? "high" : "medium",
    confidenceScore: Math.min(100, research.sourceQualityScore + (matchRecord.shepherdData ? 12 : 0)),
    generatedAt: now(),
    liveSourcesUsed: sourceUrls,
    matchEnrichmentUsed: true,
    matchId: matchRecord.matchId,
    matchIntelligenceSnapshotUsed: true,
    matchRecordUsed: true,
    missingContextFiles: [],
    missingSources: factualGaps,
    onlineResearchSnapshotUsed: true,
    outputId: `intelligence-${matchRecord.matchId}`,
    outputType: "match_intelligence_snapshot",
    retrievedContextFiles: contextRetrievalService.loadQualitySamplesForStage("match_intelligence", "match_intelligence").map((document) => document.path),
    selectedContentAngleUsed: false,
    shepherdInterpretationUsed: Boolean(matchRecord.shepherdData),
    sourceFactIdsUsed: sourceFactIds,
    sourceUrlsUsed: sourceUrls,
    variationGuardStatus: "pass",
    workflowStage: "match_intelligence",
  };
  return {
    competition: matchRecord.userInput.tournament,
    contentAngles: {
      bettingIqLesson: `${matchRecord.aiEnrichment.bettingIqConcept}: explain probability as context, not prediction.`,
      communityQuestion: `What would change your read on ${matchRecord.aiEnrichment.fixture} after team news?`,
      designAngle: matchRecord.aiEnrichment.designBriefDirection,
      localAngle: localScore >= 65 ? matchRecord.aiEnrichment.africanNigerianRelevance : "Local relevance exists only if supported by audience context; do not force it.",
      playerAngle: "Use a player-led angle only after source confirmation.",
      primaryAngle: `${matchRecord.aiEnrichment.fixture}: ${shepherdContext.strongestSignal} against ${shepherdContext.marketView}`,
      secondaryAngle: matchRecord.aiEnrichment.riskOrUncertaintyAngle,
      socialHook: matchRecord.aiEnrichment.socialAngle,
      tacticalAngle: matchRecord.aiEnrichment.keyBattle,
    },
    createdAt: now(),
    factualGaps,
    fixture: matchRecord.aiEnrichment.fixture,
    intelligenceScore: Math.min(100, 45 + research.sourceQualityScore * 0.35 + (matchRecord.shepherdData ? 18 : 0) + localScore * 0.12),
    kickoff: `${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}`,
    localAudienceContext: {
      africanRelevance: matchRecord.aiEnrichment.africanNigerianRelevance,
      communityConversationHook: matchRecord.aiEnrichment.communityAngle,
      culturalNotes: localScore >= 65 ? ["Use Nigerian/African relevance naturally; avoid forced sentiment."] : ["Do not force local relevance if the evidence is thin."],
      nigerianRelevance: matchRecord.userInput.targetGeo.toLowerCase().includes("nigeria") ? matchRecord.aiEnrichment.africanNigerianRelevance : "Nigerian relevance should be framed through reader interest, not invented local claims.",
    },
    matchId: matchRecord.matchId,
    matchSpecificTensions: [
      matchRecord.aiEnrichment.keyBattle,
      shepherdContext.marketVsModelGap,
      matchRecord.aiEnrichment.whatCouldChangeTheRead,
    ],
    officialMatchFacts: {
      matchStatus: research.verifiedFacts.matchStatus?.fact,
      sourceFactIds: [
        research.verifiedFacts.venue?.factId,
        research.verifiedFacts.kickoff?.factId,
        research.verifiedFacts.competition?.factId,
        research.verifiedFacts.round?.factId,
      ].filter((item): item is string => Boolean(item)),
      verifiedKickoff: research.verifiedFacts.kickoff?.fact,
      verifiedVenue: research.verifiedFacts.venue?.fact,
    },
    round: matchRecord.userInput.round,
    shepherdContext,
    snapshotId: `intelligence-${matchRecord.matchId}-${Date.now()}`,
    sourceMap,
    teamContext: {
      teamA: teamContext(matchRecord, "teamA", sourceFactIds),
      teamB: teamContext(matchRecord, "teamB", sourceFactIds),
    },
    updatedAt: now(),
    venue: matchRecord.userInput.venue,
  };
}

export function saveMatchIntelligenceSnapshot(matchId: string, snapshot: MatchIntelligenceSnapshot) {
  const updated = updateMatchById(matchId, { matchIntelligenceSnapshot: snapshot });
  if (updated) angleSelectionService.selectContentAngle(updated, snapshot);
  return updated;
}

export function getMatchIntelligenceSnapshot(matchId: string) {
  return getMatchById(matchId)?.matchIntelligenceSnapshot;
}

export function updateMatchIntelligenceSnapshot(snapshotId: string, updates: Partial<MatchIntelligenceSnapshot>) {
  const record = loadMatchRecords().find((item) => item.matchIntelligenceSnapshot?.snapshotId === snapshotId);
  if (!record?.matchIntelligenceSnapshot || record.matchIntelligenceSnapshot.snapshotId !== snapshotId) return undefined;
  return updateMatchById(record.matchId, {
    matchIntelligenceSnapshot: { ...record.matchIntelligenceSnapshot, ...updates, updatedAt: now() },
  });
}

export function approveMatchIntelligenceSnapshot(snapshotId: string) {
  const record = loadMatchRecords().find((item) => item.matchIntelligenceSnapshot?.snapshotId === snapshotId);
  if (!record?.matchIntelligenceSnapshot) return undefined;
  return updateMatchById(record.matchId, {
    matchIntelligenceSnapshot: { ...record.matchIntelligenceSnapshot, updatedAt: now() },
  });
}

export function markSnapshotAsNeedsReview(snapshotId: string) {
  const record = loadMatchRecords().find((item) => item.matchIntelligenceSnapshot?.snapshotId === snapshotId);
  if (!record?.matchIntelligenceSnapshot) return undefined;
  return updateMatchById(record.matchId, {
    matchIntelligenceSnapshot: {
      ...record.matchIntelligenceSnapshot,
      factualGaps: Array.from(new Set([...record.matchIntelligenceSnapshot.factualGaps, "Human review requested for this intelligence snapshot."])),
      updatedAt: now(),
    },
  });
}

export function ensureMatchIntelligence(matchRecord: MatchRecord) {
  if (matchRecord.matchIntelligenceSnapshot && matchRecord.selectedContentAngle) {
    return {
      angle: matchRecord.selectedContentAngle,
      snapshot: matchRecord.matchIntelligenceSnapshot,
    };
  }
  const snapshot = buildMatchIntelligenceSnapshot(matchRecord);
  saveMatchIntelligenceSnapshot(matchRecord.matchId, snapshot);
  const updated = getMatchById(matchRecord.matchId);
  return {
    angle: updated?.selectedContentAngle,
    snapshot,
  };
}

export const matchIntelligenceSnapshotService = {
  approveMatchIntelligenceSnapshot,
  buildMatchIntelligenceSnapshot,
  ensureMatchIntelligence,
  getMatchIntelligenceSnapshot,
  markSnapshotAsNeedsReview,
  saveMatchIntelligenceSnapshot,
  updateMatchIntelligenceSnapshot,
};
