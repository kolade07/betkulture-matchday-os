import type { MatchRecord, SourceMap } from "@/lib/masterWorkflow";

export function checkSourceGrounding(text: string, matchRecord: MatchRecord, sourceMap?: SourceMap) {
  const sourceFacts = matchRecord.sourceFacts ?? [];
  const usedFactIds = sourceMap?.sourceFactIdsUsed ?? [];
  const hasFactUse = usedFactIds.length > 0 || sourceFacts.some((fact) => text.toLowerCase().includes(fact.fact.split(":")[0].toLowerCase()));
  const hasResearch = Boolean(matchRecord.onlineResearchSnapshot);
  const hasIntelligence = Boolean(matchRecord.matchIntelligenceSnapshot);
  const issues = [
    hasResearch ? "" : "OnlineResearchSnapshot is missing.",
    hasIntelligence ? "" : "MatchIntelligenceSnapshot is missing.",
    hasFactUse ? "" : "No source facts appear to be used.",
    sourceMap ? "" : "SourceMap is missing.",
  ].filter(Boolean);
  return {
    issues,
    passed: issues.length === 0,
    status: issues.length ? "revise" as const : "pass" as const,
  };
}

export const sourceGroundingService = {
  checkSourceGrounding,
};
