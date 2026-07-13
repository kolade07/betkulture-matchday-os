import "server-only";

import type { MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";

function yearFromRecord(matchRecord: MatchRecord) {
  return (matchRecord.userInput.matchDate || new Date().toISOString()).slice(0, 4);
}

export function buildSearchQueries(matchRecord: MatchRecord, researchPurpose: ResearchPurpose = "match_enrichment") {
  const { teamA, teamB, tournament, round, venue } = matchRecord.userInput;
  const fixture = `${teamA} vs ${teamB}`;
  const year = yearFromRecord(matchRecord);
  const base = [
    `${fixture} ${tournament} ${year} fixture`,
    `${fixture} kickoff venue ${venue}`,
    `${teamA} team news vs ${teamB}`,
    `${teamB} team news vs ${teamA}`,
    `${teamA} injuries suspensions ${teamB}`,
    `${teamA} vs ${teamB} predicted lineups`,
    `${teamA} recent form`,
    `${teamB} recent form`,
    `${fixture} match preview`,
    `${tournament} ${teamA} ${teamB} official match centre`,
    `${fixture} ${round} official`,
  ];

  if (researchPurpose === "atg_review" || researchPurpose === "report") {
    base.push(
      `${fixture} final score`,
      `${fixture} goalscorers`,
      `${fixture} match report`,
      `${fixture} penalties extra time`,
      `${fixture} highlights key events`,
    );
  }

  return Array.from(new Set(base.map((query) => query.replace(/\s+/g, " ").trim()).filter(Boolean)));
}

export const searchQueryBuilderService = {
  buildSearchQueries,
};
