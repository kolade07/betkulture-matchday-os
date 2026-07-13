import "server-only";

import type { MatchRecord } from "@/lib/masterWorkflow";

function normalizeEntity(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function resolveTeamEntity(input: string, matchRecord: MatchRecord) {
  const normalized = normalizeEntity(input);
  const teamA = normalizeEntity(matchRecord.userInput.teamA);
  const teamB = normalizeEntity(matchRecord.userInput.teamB);
  if (normalized === teamA || normalized.includes(teamA) || teamA.includes(normalized)) return matchRecord.userInput.teamA;
  if (normalized === teamB || normalized.includes(teamB) || teamB.includes(normalized)) return matchRecord.userInput.teamB;
  return input;
}

export function fixtureMatchesMatchRecord(text: string, matchRecord: MatchRecord) {
  const normalized = normalizeEntity(text);
  return normalized.includes(normalizeEntity(matchRecord.userInput.teamA)) && normalized.includes(normalizeEntity(matchRecord.userInput.teamB));
}

export const entityResolutionService = {
  fixtureMatchesMatchRecord,
  normalizeEntity,
  resolveTeamEntity,
};
