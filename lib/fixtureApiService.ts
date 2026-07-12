"use client";

import type { MatchRecord } from "@/lib/masterWorkflow";

export type FixtureLike = {
  id?: string;
  matchId?: string;
  fixture?: string;
  teamA?: string;
  teamB?: string;
  tournament?: string;
  round?: string;
  matchDate?: string;
  kickoffTime?: string;
  targetGeo?: string;
  contentAngle?: string;
  status?: string;
  priorityScore?: number;
  priorityTier?: PriorityTier;
  hasShepherdData?: boolean;
  hasRecord?: boolean;
};

export type PriorityTier = "S-tier" | "A-tier" | "B-tier" | "C-tier";

export type PriorityMatch = FixtureLike & {
  africanNigerianRelevance: number;
  audienceDemand: number;
  contentOpportunity: number;
  matchImportance: number;
  timingSeoValue: number;
  priorityScore: number;
  priorityTier: PriorityTier;
  nextAction: string;
};

type ScoreSignals = {
  audienceDemand?: number;
  contentOpportunity?: number;
  seoDemand?: number;
};

const africanTeams = new Set([
  "morocco",
  "senegal",
  "nigeria",
  "ghana",
  "cameroon",
  "egypt",
  "tunisia",
  "algeria",
  "south africa",
]);

const highDemandTeams = new Set([
  "brazil",
  "england",
  "france",
  "mexico",
  "united states",
  "belgium",
  "canada",
  "morocco",
  "norway",
]);

function clamp(value: number, max: number) {
  return Math.max(0, Math.min(max, Math.round(value)));
}

function tierFromScore(score: number): PriorityTier {
  if (score >= 85) return "S-tier";
  if (score >= 70) return "A-tier";
  if (score >= 50) return "B-tier";
  return "C-tier";
}

function fixtureName(fixture: FixtureLike) {
  if (fixture.fixture) return fixture.fixture;
  if (fixture.teamA && fixture.teamB) return `${fixture.teamA} vs ${fixture.teamB}`;
  return "Untitled fixture";
}

function daysToKickoff(fixture: FixtureLike) {
  if (!fixture.matchDate) return 5;
  const kickoff = new Date(`${fixture.matchDate}T${fixture.kickoffTime || "12:00"}`);
  const diff = kickoff.getTime() - Date.now();
  return diff / 86_400_000;
}

function getNextAction(status?: string) {
  switch (status) {
    case "intake_saved":
      return "Open Shepherd";
    case "shepherd_interpreted":
    case "article_generated":
    case "article_editing":
      return "Create/Edit Article";
    case "article_saved":
    case "atomised":
      return "Atomise";
    case "queued":
    case "scheduled":
      return "Publishing";
    case "published":
    case "reported":
      return "Review Scorecard";
    default:
      return "Start Intake";
  }
}

export function normalizeRecordAsFixture(record: MatchRecord): FixtureLike {
  return {
    contentAngle: record.aiEnrichment.contentAngle,
    fixture: record.aiEnrichment.fixture,
    hasRecord: true,
    hasShepherdData: Boolean(record.shepherdData),
    kickoffTime: record.userInput.kickoffTime,
    matchDate: record.userInput.matchDate,
    matchId: record.matchId,
    priorityScore: record.aiEnrichment.priorityScore,
    priorityTier: record.aiEnrichment.priorityTier,
    round: record.userInput.round,
    status: record.status,
    targetGeo: record.userInput.targetGeo,
    teamA: record.userInput.teamA,
    teamB: record.userInput.teamB,
    tournament: record.userInput.tournament,
  };
}

export function calculatePriorityMatches(
  fixtures: FixtureLike[],
  shepherdData: Record<string, unknown> = {},
  contentHistory: Record<string, unknown> = {},
  seoSignals: Record<string, ScoreSignals> = {},
): PriorityMatch[] {
  return fixtures
    .map((fixture) => {
      const key = fixture.matchId ?? fixture.id ?? fixtureName(fixture);
      const text = `${fixture.teamA ?? ""} ${fixture.teamB ?? ""} ${fixture.fixture ?? ""} ${fixture.targetGeo ?? ""}`.toLowerCase();
      const tournament = (fixture.tournament ?? "").toLowerCase();
      const round = (fixture.round ?? "").toLowerCase();
      const signals = seoSignals[key] ?? {};

      const audienceDemand = clamp(
        fixture.priorityScore ? fixture.priorityScore / 4 : (signals.audienceDemand ?? 12) + (highDemandTeams.has((fixture.teamA ?? "").toLowerCase()) ? 5 : 0) + (highDemandTeams.has((fixture.teamB ?? "").toLowerCase()) ? 5 : 0),
        25,
      );
      const africanNigerianRelevance = clamp(
        (text.includes("nigeria") || text.includes("africa") ? 12 : 0) +
          (africanTeams.has((fixture.teamA ?? "").toLowerCase()) ? 8 : 0) +
          (africanTeams.has((fixture.teamB ?? "").toLowerCase()) ? 8 : 0) +
          (fixture.targetGeo?.toLowerCase().includes("nigeria") ? 7 : 0),
        25,
      );
      const matchImportance = clamp(
        (tournament.includes("world cup") ? 11 : tournament.includes("champions league") ? 9 : 6) +
          (round.includes("final") ? 9 : round.includes("semi") || round.includes("round of") ? 6 : 3),
        20,
      );
      const contentOpportunity = clamp(
        (signals.contentOpportunity ?? 8) +
          (fixture.hasShepherdData || shepherdData[key] ? 5 : 0) +
          (fixture.contentAngle ? 4 : 0) +
          (!contentHistory[key] ? 3 : 0),
        20,
      );
      const days = daysToKickoff(fixture);
      const timingSeoValue = clamp((signals.seoDemand ?? 4) + (days >= 0 && days <= 3 ? 6 : days <= 7 ? 4 : 2), 10);
      const priorityScore = clamp(
        audienceDemand + africanNigerianRelevance + matchImportance + contentOpportunity + timingSeoValue,
        100,
      );

      return {
        ...fixture,
        africanNigerianRelevance,
        audienceDemand,
        contentOpportunity,
        fixture: fixtureName(fixture),
        matchImportance,
        nextAction: getNextAction(fixture.status),
        priorityScore,
        priorityTier: tierFromScore(priorityScore),
        timingSeoValue,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

export const fixtureApiService = {
  async fetchFixtures(): Promise<FixtureLike[]> {
    // TODO: replace this clean adapter with an official fixtures provider.
    return [];
  },
  async fetchFixtureById(fixtureId: string): Promise<FixtureLike | undefined> {
    const fixtures = await this.fetchFixtures();
    return fixtures.find((fixture) => fixture.id === fixtureId || fixture.matchId === fixtureId);
  },
  normalizeFixtureData(rawFixture: Partial<FixtureLike>): FixtureLike {
    return {
      ...rawFixture,
      fixture: fixtureName(rawFixture),
    };
  },
  enrichFixturesWithShepherdAvailability(fixtures: FixtureLike[], shepherdAvailability: Record<string, unknown> = {}) {
    return fixtures.map((fixture) => ({
      ...fixture,
      hasShepherdData: Boolean(shepherdAvailability[fixture.matchId ?? fixture.id ?? fixtureName(fixture)]),
    }));
  },
  scorePriorityFixtures(
    fixtures: FixtureLike[],
    shepherdData: Record<string, unknown> = {},
    contentHistory: Record<string, unknown> = {},
    seoSignals: Record<string, ScoreSignals> = {},
  ) {
    return calculatePriorityMatches(fixtures, shepherdData, contentHistory, seoSignals);
  },
};
