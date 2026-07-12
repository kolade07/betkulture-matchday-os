import type { MatchRecord } from "@/lib/masterWorkflow";

export function detectGenericTeamSwapRisk(text: string, matchRecord: MatchRecord) {
  const lower = text.toLowerCase();
  const teamA = matchRecord.userInput.teamA.toLowerCase();
  const teamB = matchRecord.userInput.teamB.toLowerCase();
  const hasTeams = lower.includes(teamA) || lower.includes(teamB) || lower.includes(matchRecord.aiEnrichment.fixture.toLowerCase());
  const hasShepherd = /shepherd|signal|market view|value gap|event outcome|team news|uncertainty/i.test(text);
  const hasSpecific = /venue|kickoff|tactical|player|lineup|tempo|round|source|risk/i.test(text);
  if (!hasTeams) return "high" as const;
  if (!hasShepherd || !hasSpecific) return "medium" as const;
  return "low" as const;
}

export const genericOutputRejector = {
  detectGenericTeamSwapRisk,
};
