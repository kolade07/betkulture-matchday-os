import {
  getMatchById,
  updateMatchById,
  type ContentAngleCandidate,
  type MatchIntelligenceSnapshot,
  type MatchRecord,
  type SelectedContentAngle,
} from "@/lib/masterWorkflow";
import { contentAngleScorer } from "@/lib/services/contentAngleScorer";
import { outputMemoryService } from "@/lib/services/outputMemoryService";

function now() {
  return new Date().toISOString();
}

function createCandidate(
  matchRecord: MatchRecord,
  title: string,
  angleType: ContentAngleCandidate["angleType"],
  shortDescription: string,
  intelligence: MatchIntelligenceSnapshot,
  uniquenessScore: number,
): ContentAngleCandidate {
  return {
    angleId: `angle-${matchRecord.matchId}-${angleType}`,
    angleType,
    confidence: Math.min(100, intelligence.intelligenceScore),
    evidence: [
      intelligence.shepherdContext.strongestSignal,
      intelligence.matchSpecificTensions[0],
      intelligence.factualGaps.length ? `Gap: ${intelligence.factualGaps[0]}` : "Core match facts are available.",
    ].filter(Boolean),
    localAudiencePull: intelligence.localAudienceContext.communityConversationHook,
    matchId: matchRecord.matchId,
    onlineSourceSupport: intelligence.officialMatchFacts.sourceFactIds.length ? "Supported by saved source facts." : "Limited source support; verify before publishing.",
    playerSupport: intelligence.contentAngles.playerAngle,
    riskNote: intelligence.shepherdContext.uncertaintyNote,
    shepherdSupport: intelligence.shepherdContext.plainEnglishRead,
    shortDescription,
    tacticalSupport: intelligence.contentAngles.tacticalAngle,
    title,
    uniquenessScore,
  };
}

export function generateContentAngleCandidates(matchRecord: MatchRecord, intelligence = matchRecord.matchIntelligenceSnapshot) {
  if (!intelligence) return [];
  const candidates = [
    createCandidate(matchRecord, intelligence.contentAngles.primaryAngle, "market_vs_model_gap", "Use the Shepherd gap as the spine, then explain what could change it.", intelligence, 82),
    createCandidate(matchRecord, intelligence.contentAngles.tacticalAngle, "tactical_control", "Make the match about tempo, structure, and the most relevant tactical tension.", intelligence, 76),
    createCandidate(matchRecord, intelligence.contentAngles.localAngle, "african_storyline", "Use Nigerian/African reader relevance naturally where it is supported.", intelligence, 70),
    createCandidate(matchRecord, intelligence.contentAngles.secondaryAngle, /draw/i.test(intelligence.contentAngles.secondaryAngle) ? "draw_risk" : "knockout_pressure", "Use the secondary uncertainty as the supporting editorial thread.", intelligence, 68),
  ];
  return candidates.sort((a, b) => contentAngleScorer.scoreContentAngle(b, outputMemoryService.getRecentOutputFingerprints(6)) - contentAngleScorer.scoreContentAngle(a, outputMemoryService.getRecentOutputFingerprints(6)));
}

export function selectContentAngle(matchRecord: MatchRecord, intelligence = matchRecord.matchIntelligenceSnapshot): SelectedContentAngle {
  const candidates = generateContentAngleCandidates(matchRecord, intelligence);
  const [primary, secondary = primary, ...rejected] = candidates;
  if (!primary) {
    throw new Error("Match intelligence is required before selecting an article angle.");
  }
  const selected: SelectedContentAngle = {
    approvedByUser: false,
    bettingIqLesson: intelligence?.contentAngles.bettingIqLesson ?? matchRecord.aiEnrichment.bettingIqConcept,
    communityAngle: intelligence?.contentAngles.communityQuestion ?? matchRecord.aiEnrichment.communityAngle,
    createdAt: now(),
    designAngle: intelligence?.contentAngles.designAngle ?? matchRecord.aiEnrichment.designBriefDirection,
    matchId: matchRecord.matchId,
    primaryAngle: primary,
    reasonForSelection: `${primary.title} has the strongest mix of Shepherd support, source facts, match specificity, and variation from recent outputs.`,
    rejectedAngles: rejected,
    secondaryAngle: secondary,
    selectedAngleId: primary.angleId,
    socialHook: intelligence?.contentAngles.socialHook ?? matchRecord.aiEnrichment.socialAngle,
  };
  updateMatchById(matchRecord.matchId, {
    contentAngleCandidates: candidates,
    selectedContentAngle: selected,
  });
  return selected;
}

export function approveSelectedContentAngle(matchId: string) {
  const record = getMatchById(matchId);
  if (!record?.selectedContentAngle) return undefined;
  return updateMatchById(matchId, {
    selectedContentAngle: { ...record.selectedContentAngle, approvedByUser: true },
  });
}

export const angleSelectionService = {
  approveSelectedContentAngle,
  generateContentAngleCandidates,
  selectContentAngle,
};
