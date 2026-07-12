import type { MatchUserInput } from "@/lib/masterWorkflow";

export type NeutralSportsContext = {
  sourceCheckWarnings: string[];
  status: "available" | "unavailable";
  teamNews?: string;
};

export const sportsDataService = {
  fetchCompetitionInfo(_competition: string): NeutralSportsContext {
    return { sourceCheckWarnings: ["Neutral competition feed is not connected."], status: "unavailable" };
  },
  fetchFixtureById(_fixtureId: string): NeutralSportsContext {
    return { sourceCheckWarnings: ["Neutral fixture feed is not connected."], status: "unavailable" };
  },
  fetchFixtures(): NeutralSportsContext {
    return { sourceCheckWarnings: ["Neutral fixture feed is not connected."], status: "unavailable" };
  },
  fetchRecentForm(_teamName: string): NeutralSportsContext {
    return { sourceCheckWarnings: ["Recent form feed is not connected; verify form manually."], status: "unavailable" };
  },
  fetchSquadOrTeamNews(_teamName: string): NeutralSportsContext {
    return { sourceCheckWarnings: ["Team news feed is not connected; check official team sources before publishing."], status: "unavailable" };
  },
  fetchTeamInfo(_teamName: string): NeutralSportsContext {
    return { sourceCheckWarnings: ["Team info feed is not connected."], status: "unavailable" };
  },
  normalizeSportsData(input: MatchUserInput) {
    return {
      fixture: `${input.teamA} vs ${input.teamB}`,
      sourceCheckWarnings: ["Live sports adapters are unavailable in local MVP mode."],
    };
  },
};
