import type { MatchRecord } from "@/lib/masterWorkflow";

export function buildMatchSearchQueries(matchRecord: MatchRecord) {
  const fixture = matchRecord.aiEnrichment.fixture;
  return [
    `${fixture} ${matchRecord.userInput.tournament} official match centre`,
    `${fixture} ${matchRecord.userInput.round} venue kickoff official`,
    `${fixture} team news injuries`,
    `${fixture} tactical preview`,
    `${fixture} Nigerian African relevance`,
  ];
}

export const sourceSearchService = {
  buildMatchSearchQueries,
};
