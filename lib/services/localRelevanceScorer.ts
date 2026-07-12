import type { MatchRecord, OnlineResearchSnapshot } from "@/lib/masterWorkflow";

export function scoreLocalRelevance(matchRecord: MatchRecord, research?: OnlineResearchSnapshot) {
  const haystack = `${matchRecord.userInput.targetGeo} ${matchRecord.aiEnrichment.africanNigerianRelevance} ${research?.localRelevance.map((fact) => fact.fact).join(" ") ?? ""}`.toLowerCase();
  let score = 35;
  if (/nigeria|lagos|abuja|naija/.test(haystack)) score += 30;
  if (/africa|african|morocco|ghana|senegal|cameroon|ivory|egypt|tunisia|algeria/.test(haystack)) score += 20;
  if (/england|brazil|france|belgium|canada|mexico/.test(haystack)) score += 10;
  return Math.min(100, score);
}

export const localRelevanceScorer = {
  scoreLocalRelevance,
};
