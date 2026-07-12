import type { MatchRecord } from "@/lib/masterWorkflow";

export type LiveContextResult = {
  sourceNotes: string[];
  sources: string[];
  status: "available" | "unavailable" | "manual";
  warnings: string[];
};

export const liveContextService = {
  createSourceCheckList(matchRecord: MatchRecord) {
    return [
      `Confirm fixture: ${matchRecord.aiEnrichment.fixture}`,
      `Confirm kickoff: ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}`,
      `Confirm venue: ${matchRecord.userInput.venue}`,
      "Check official team news close to publication.",
      "Verify any injury, lineup, weather, or suspension claim before publishing.",
    ];
  },
  fetchOfficialFixtureContext(_matchRecord: MatchRecord): LiveContextResult {
    return {
      sourceNotes: [],
      sources: [],
      status: "unavailable",
      warnings: ["Official fixture context adapter is not connected."],
    };
  },
  fetchTeamNewsContext(_matchRecord: MatchRecord): LiveContextResult {
    return {
      sourceNotes: [],
      sources: [],
      status: "unavailable",
      warnings: ["Team news adapter is not connected; do not invent lineup or injury facts."],
    };
  },
  fetchTrustedNewsContext(_matchRecord: MatchRecord): LiveContextResult {
    return {
      sourceNotes: [],
      sources: [],
      status: "unavailable",
      warnings: ["Trusted news adapter is not connected."],
    };
  },
  verifyClaimAgainstSources(claim: string, sources: string[]) {
    return {
      claim,
      verified: sources.some((source) => source.toLowerCase().includes(claim.toLowerCase())),
      warning: sources.length === 0 ? "No sources supplied for this claim." : undefined,
    };
  },
};
