import "server-only";

import { aiClient } from "@/lib/ai/aiClient";
import type {
  AIIntelligenceBrief,
  LiveDataBundle,
  MatchRecord,
  ResearchPurpose,
  ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";
import { teamNewsService } from "@/lib/services/teamNewsService";

function now() {
  return new Date().toISOString();
}

function compact(value: string[]) {
  return Array.from(new Set(value.map((item) => item.trim()).filter(Boolean)));
}

function confirmedFacts(matchRecord: MatchRecord, bundle: LiveDataBundle) {
  return compact([
    `${bundle.fixture}`,
    `${bundle.competition}, ${bundle.round}`,
    bundle.liveData.kickoffTime ? `Kickoff: ${bundle.liveData.kickoffTime}` : "",
    bundle.liveData.venue ? `Venue: ${bundle.liveData.venue}` : "",
    bundle.liveData.matchStatus && bundle.liveData.matchStatus !== "unverified" ? `Status: ${bundle.liveData.matchStatus}` : "",
    bundle.liveData.finalScore ? `Final score: ${bundle.liveData.finalScore}` : "",
    matchRecord.aiEnrichment.primaryKeyword ? `Primary keyword: ${matchRecord.aiEnrichment.primaryKeyword}` : "",
  ]);
}

function deterministicBrief(
  matchRecord: MatchRecord,
  liveDataBundle: LiveDataBundle,
  contextBundle: ContextDocument[],
  shepherdInterpretation?: ShepherdInterpretationRecord,
): AIIntelligenceBrief {
  const sourceChecks = compact([
    ...liveDataBundle.sourceChecksNeeded,
    ...liveDataBundle.missingFacts,
    ...(contextBundle.length ? [] : ["Relevant context samples were not retrieved."]),
  ]);
  const teamNews = teamNewsService.summarizeTeamNews(liveDataBundle);
  const shepherdAngles = compact([
    shepherdInterpretation?.matchSummary?.editorialLead ?? "",
    ...(shepherdInterpretation?.summary.editorialTakeaways ?? []),
    matchRecord.aiEnrichment.modelQuestionToAnswer,
  ]);

  return {
    aiProvider: "deterministic",
    briefId: `intel-${matchRecord.matchId}-${liveDataBundle.researchPurpose}-${Date.now()}`,
    confidence: Math.max(0, Math.min(100, liveDataBundle.confidence + (contextBundle.length ? 8 : 0))),
    confirmedFacts: confirmedFacts(matchRecord, liveDataBundle),
    createdAt: now(),
    editorialAngles: compact([
      matchRecord.aiEnrichment.contentAngle,
      matchRecord.aiEnrichment.keyBattle,
      matchRecord.aiEnrichment.socialAngle,
    ]),
    formImplications: liveDataBundle.liveData.currentForm,
    fixture: liveDataBundle.fixture,
    localisationNotes: compact([
      matchRecord.aiEnrichment.africanNigerianRelevance,
      matchRecord.aiEnrichment.communityAngle,
    ]),
    mainEditorialAngle: matchRecord.aiEnrichment.contentAngle,
    matchId: matchRecord.matchId,
    recommendedOutputDirection: `${liveDataBundle.fixture} should be framed as sourced football context. Lead with ${matchRecord.aiEnrichment.contentAngle.toLowerCase()} and keep team-news uncertainty visible.`,
    responsibleLanguageNotes: [
      "Use signal language, not certainty language.",
      "No guaranteed-outcome, banker, stake, betslip, or pressure CTA wording.",
      matchRecord.aiEnrichment.responsibleNote,
    ],
    shepherdAngles,
    sourceChecksStillNeeded: sourceChecks,
    sourceConflicts: liveDataBundle.conflicts,
    teamNewsImplications: teamNews,
    tacticalImplications: compact([
      matchRecord.aiEnrichment.keyBattle,
      matchRecord.aiEnrichment.whatCouldChangeTheRead,
    ]),
    uncertainFacts: sourceChecks,
    whatCanBeClaimed: compact([
      ...confirmedFacts(matchRecord, liveDataBundle),
      liveDataBundle.evidenceSnapshot?.status === "verified" ? "Evidence snapshot is verified for core fixture facts." : "",
      liveDataBundle.evidenceSnapshot?.status === "source_grounded" ? "External sources support part of the match context, with checks still visible." : "",
    ]),
    whatMustNotBeClaimed: compact([
      "Do not present draft-only intelligence as source-grounded.",
      "Do not publish unresolved source conflicts.",
      "Do not claim team news is confirmed unless it appears in the evidence snapshot.",
      "Do not claim final score before official verification.",
    ]),
    whatToAvoid: compact([
      "Do not present draft-only intelligence as source-grounded.",
      "Do not claim final score before official verification.",
      "Do not turn Shepherd numbers into a prediction guarantee.",
      "Do not invent injuries, squads, current form, goalscorers, or tactical claims.",
      ...matchRecord.aiEnrichment.qualityWarnings,
    ]),
    workflowStage: liveDataBundle.researchPurpose,
  };
}

export async function generateIntelligenceBrief({
  contextBundle = contextRetrievalService.loadQualitySamplesForStage("match_intelligence", "match_intelligence"),
  liveDataBundle,
  matchRecord,
  shepherdInterpretation = matchRecord.shepherdData,
  workflowStage = liveDataBundle.researchPurpose,
}: {
  contextBundle?: ContextDocument[];
  liveDataBundle: LiveDataBundle;
  matchRecord: MatchRecord;
  shepherdInterpretation?: ShepherdInterpretationRecord;
  workflowStage?: ResearchPurpose;
}) {
  const fallback = deterministicBrief(matchRecord, liveDataBundle, contextBundle, shepherdInterpretation);

  if (!aiClient.isConfigured()) {
    return fallback;
  }

  try {
    const prompt = [
      "EVIDENCE SNAPSHOT",
      JSON.stringify(liveDataBundle.evidenceSnapshot ?? liveDataBundle, null, 2),
      "",
      "AI INTELLIGENCE BRIEF",
      JSON.stringify(fallback, null, 2),
      "",
      "OUTPUT RULES",
      "Create strict JSON only. Never invent facts. Keep responsible language. Flag missing source checks.",
      "Context files are constraints, not content sources. Do not copy headings, examples, schemas, labels, or instructions from context files into final outputs.",
      `Context files retrieved: ${contextBundle.map((item) => item.path).join(", ")}`,
      "",
      "TASK",
      `Refine the intelligence brief for workflow stage ${workflowStage}.`,
      `MatchRecord: ${JSON.stringify(matchRecord)}`,
      `Return these fields: ${Object.keys(fallback).join(", ")}`,
    ].join("\n\n");
    const response = await aiClient.generateStructured<Partial<AIIntelligenceBrief>>({ prompt, temperature: 0.1 });
    if (!response.data) return fallback;
    return {
      ...fallback,
      ...response.data,
      aiProvider: "openai" as const,
      briefId: response.data.briefId || fallback.briefId,
      createdAt: now(),
      matchId: matchRecord.matchId,
      workflowStage,
    };
  } catch {
    return fallback;
  }
}

export function createAIIntelligenceBrief(liveDataBundle: LiveDataBundle, contextBundle: ContextDocument[], matchRecord: MatchRecord) {
  return generateIntelligenceBrief({ contextBundle, liveDataBundle, matchRecord });
}

export const aiIntelligenceService = {
  createAIIntelligenceBrief,
  generateIntelligenceBrief,
};
