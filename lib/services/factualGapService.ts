import type { MatchRecord } from "@/lib/masterWorkflow";

export function detectFactualGaps(matchRecord: MatchRecord) {
  const facts = matchRecord.sourceFacts ?? [];
  return [
    facts.some((fact) => fact.category === "venue") ? "" : "Venue needs source confirmation.",
    facts.some((fact) => fact.category === "kickoff") ? "" : "Kickoff needs source confirmation.",
    facts.some((fact) => fact.category === "team_news" && fact.confidence !== "low") ? "" : "Team news should be checked before publishing.",
    facts.some((fact) => fact.category === "form") ? "" : "Recent form source is missing or limited.",
  ].filter(Boolean);
}

export const factualGapService = {
  detectFactualGaps,
};
