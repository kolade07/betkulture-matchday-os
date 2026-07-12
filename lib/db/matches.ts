import { format } from "date-fns";
import { nanoid } from "nanoid";
import { matchCreateSchema, matchUpdateSchema } from "@/lib/schemas";
import { upsertRow } from "@/lib/server/supabaseRest";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { Match } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseFixture(input: { awayTeam?: string; fixture?: string; homeTeam?: string; teamA?: string; teamB?: string }) {
  if (input.homeTeam || input.awayTeam || input.teamA || input.teamB) {
    return {
      awayTeam: input.awayTeam ?? input.teamB ?? "Team B",
      homeTeam: input.homeTeam ?? input.teamA ?? "Team A",
    };
  }

  const [homeTeam, awayTeam] = (input.fixture ?? "")
    .split(/\s+v(?:s\.?)?\s+/i)
    .map((team) => team.trim())
    .filter(Boolean);

  return {
    awayTeam: awayTeam || "Team B",
    homeTeam: homeTeam || input.fixture || "Team A",
  };
}

export function generateMatchCode(input: {
  awayTeam?: string;
  fixture?: string;
  homeTeam?: string;
  kickoff?: string;
  kickoffAt?: string;
  round?: string;
  stage?: string;
  teamA?: string;
  teamB?: string;
  tournament?: string;
  competition?: string;
}) {
  const { awayTeam, homeTeam } = parseFixture(input);
  const kickoff = input.kickoffAt ?? input.kickoff ?? new Date().toISOString();
  const datePart = format(new Date(kickoff), "yyyy-MM-dd");
  const raw = [
    input.tournament ?? input.competition ?? "match",
    input.round ?? input.stage ?? "round",
    homeTeam,
    awayTeam,
    datePart,
  ].join(" ");

  return slugify(raw);
}

export async function createMatch(request: Request, input: unknown) {
  const parsed = matchCreateSchema.parse(input);
  const { awayTeam, homeTeam } = parseFixture(parsed);
  const now = new Date().toISOString();
  const matchCode = parsed.matchCode ?? generateMatchCode(parsed);
  const match: Match = {
    audienceRelevance: parsed.audienceRelevance,
    awayTeam,
    competition: parsed.tournament ?? parsed.competition ?? "World Cup 2026",
    contentAngle: parsed.contentAngle,
    createdAt: now,
    editorialPriority: parsed.editorialPriority,
    homeTeam,
    id: parsed.id ?? `match-${matchCode}-${nanoid(6)}`,
    internalLinks: parsed.internalLinks,
    keyNarrative: parsed.keyNarrative,
    kickoffAt: new Date(parsed.kickoffAt ?? parsed.kickoff ?? now).toISOString(),
    matchCode,
    operatorProofNote: parsed.operatorProofNote,
    priorityScore: parsed.priorityScore,
    priorityTier: parsed.priorityTier,
    responsibleWording:
      parsed.responsibleWording ??
      parsed.responsibleNote ??
      "18+ only. No guarantees. Keep this match context responsible and risk-aware.",
    sourceChecks: parsed.sourceChecks,
    stage: parsed.round ?? parsed.stage ?? "Group stage",
    status: "interpreting",
    targetGeo: parsed.targetGeo,
    updatedAt: now,
    venue: parsed.venue,
    workflowStep: "shepherd",
  };

  const savedMatch = await upsertWorkflowItem("matches", request, match);

  for (const sourceCheck of parsed.sourceChecks) {
    await upsertRow("source_checks", request, {
      id: `source-${savedMatch.id}-${slugify(sourceCheck.label)}`,
      label: sourceCheck.label,
      match_id: savedMatch.id,
      status: sourceCheck.status,
    });
  }

  return savedMatch;
}

export async function updateMatch(request: Request, matchId: string, input: unknown) {
  return updateWorkflowItem(
    "matches",
    request,
    matchId,
    matchUpdateSchema.parse(input) as Partial<Match>,
  );
}

export async function getMatchById(request: Request, matchId: string) {
  return getWorkflowItem("matches", request, matchId);
}

export async function getMatchByCode(request: Request, matchCode: string) {
  const matches = await listWorkflowItems("matches", request);

  return matches.find((match) => match.id === matchCode || match.id.endsWith(matchCode));
}

export async function listMatchesByOrganization(request: Request, _organizationId?: string) {
  return listWorkflowItems("matches", request);
}

export async function listTodayFixtures(request: Request, organizationId?: string) {
  const today = new Date().toISOString().slice(0, 10);
  const matches = await listMatchesByOrganization(request, organizationId);

  return matches.filter((match) => match.kickoffAt.slice(0, 10) === today);
}

export async function updateMatchStatus(
  request: Request,
  matchId: string,
  status: Match["status"],
) {
  return updateWorkflowItem("matches", request, matchId, { status });
}
