import type { MatchRecord } from "@/lib/masterWorkflow";

export type SourceFetchResult = {
  sourceName: string;
  sourceUrl: string;
  text: string;
};

export function fetchMatchSources(matchRecord: MatchRecord): SourceFetchResult[] {
  const userSources = matchRecord.userInput.sourceLinks?.map((sourceUrl, index) => ({
    sourceName: `User source ${index + 1}`,
    sourceUrl,
    text: `${matchRecord.aiEnrichment.fixture} source supplied during match intake.`,
  })) ?? [];

  return [
    {
      sourceName: "Match Intake Record",
      sourceUrl: `internal://match-record/${matchRecord.matchId}`,
      text: `${matchRecord.aiEnrichment.fixture}. ${matchRecord.userInput.tournament}, ${matchRecord.userInput.round}. Kickoff ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}. Venue ${matchRecord.userInput.venue}. Target audience ${matchRecord.userInput.targetGeo}.`,
    },
    {
      sourceName: "Shepherd Interpretation",
      sourceUrl: `internal://shepherd/${matchRecord.matchId}`,
      text: matchRecord.shepherdData?.matchSummary?.editorialLead ?? matchRecord.shepherdData?.summary.editorialTakeaways.join(" ") ?? "Shepherd interpretation not yet approved.",
    },
    ...userSources,
  ];
}

export const sourceFetchService = {
  fetchMatchSources,
};
