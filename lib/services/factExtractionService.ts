import "server-only";

import type { ExtractedFact, ExtractedSourceFacts, MatchRecord, SourceCandidate } from "@/lib/masterWorkflow";

function firstMatch(text: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return "";
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function snippets(text: string, patterns: RegExp[], limit = 4) {
  const sentences = text.split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
  const matches = sentences.filter((sentence) => patterns.some((pattern) => pattern.test(sentence)));
  return Array.from(new Set(matches)).slice(0, limit).map((sentence) => sentence.slice(0, 240));
}

function confidenceFromFacts(facts: Omit<ExtractedSourceFacts, "factsConfidence" | "facts">) {
  const fields = [
    facts.fixture,
    facts.date,
    facts.kickoffTime,
    facts.venue,
    facts.competition,
    facts.round,
    ...facts.teamNews,
    ...facts.injuries,
    ...facts.suspensions,
    ...facts.recentForm,
    facts.finalScore,
  ].filter(Boolean);
  return Math.min(100, 30 + fields.length * 6);
}

function fact(field: ExtractedFact["field"], value: string, candidate: SourceCandidate, confidence = 62, team?: string): ExtractedFact[] {
  if (!value) return [];
  return [{
    confidence,
    field,
    freshness: candidate.freshnessScore >= 70 ? "fresh" : candidate.freshnessScore >= 45 ? "acceptable" : "unknown",
    sourceId: candidate.sourceId,
    team,
    value,
  }];
}

function listFacts(field: ExtractedFact["field"], values: string[], candidate: SourceCandidate, confidence = 58, team?: string): ExtractedFact[] {
  return values.flatMap((value) => fact(field, value, candidate, confidence, team));
}

export function extractFactsFromSource(pageContent: { bodyText: string; headings: string[]; metaDescription: string; title: string }, matchRecord: MatchRecord, candidate: SourceCandidate): ExtractedSourceFacts {
  const text = `${pageContent.title}. ${pageContent.metaDescription}. ${pageContent.headings.join(". ")}. ${pageContent.bodyText}`;
  const fixturePattern = `${escapeRegExp(matchRecord.userInput.teamA)}\\s+(?:v|vs|versus)\\s+${escapeRegExp(matchRecord.userInput.teamB)}`;
  const reverseFixturePattern = `${escapeRegExp(matchRecord.userInput.teamB)}\\s+(?:v|vs|versus)\\s+${escapeRegExp(matchRecord.userInput.teamA)}`;
  const draft = {
    cards: snippets(text, [/yellow card/i, /red card/i, /booked/i], 3),
    competition: firstMatch(text, [/Competition[:\s]+([^.\n]+)/i]) || (text.toLowerCase().includes(matchRecord.userInput.tournament.toLowerCase()) ? matchRecord.userInput.tournament : ""),
    confirmedLineups: snippets(text, [/confirmed lineup/i, /starting xi/i, /line-up/i], 4),
    date: firstMatch(text, [/\b(\d{4}-\d{2}-\d{2})\b/, /\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b/i]),
    extraTime: /extra time/i.test(text),
    finalScore: firstMatch(text, [/\b(\d{1,2}\s*[-–]\s*\d{1,2})\b/]),
    fixture: new RegExp(fixturePattern, "i").test(text) ? `${matchRecord.userInput.teamA} vs ${matchRecord.userInput.teamB}` : new RegExp(reverseFixturePattern, "i").test(text) ? `${matchRecord.userInput.teamB} vs ${matchRecord.userInput.teamA}` : "",
    goalscorers: snippets(text, [/scored/i, /goalscorer/i, /goal from/i], 5),
    injuries: snippets(text, [/injur/i, /fitness/i, /doubt/i, /ruled out/i], 4),
    keyEvents: snippets(text, [/goal/i, /penalty/i, /red card/i, /extra time/i], 6),
    kickoffTime: firstMatch(text, [/\b(\d{1,2}:\d{2}\s?(?:AM|PM|WAT|UTC|GMT)?)\b/i]),
    managerQuotes: snippets(text, [/said/i, /manager/i, /coach/i, /press conference/i], 3),
    matchStatus: /full[-\s]?time|final score/i.test(text) ? "FINISHED" : /postponed/i.test(text) ? "POSTPONED" : /live/i.test(text) ? "LIVE" : "",
    penalties: /penalt/i.test(text),
    predictedLineups: snippets(text, [/predicted lineup/i, /likely lineup/i, /expected xi/i], 4),
    recentForm: snippets(text, [/form/i, /last five/i, /recent/i, /unbeaten/i, /lost/i, /won/i], 4),
    round: text.toLowerCase().includes(matchRecord.userInput.round.toLowerCase()) ? matchRecord.userInput.round : "",
    sourceCandidateId: candidate.sourceId,
    sourceSummary: [
      pageContent.title || candidate.title,
      pageContent.metaDescription,
      snippets(text, [/team news/i, /injur/i, /form/i, /venue/i, /kickoff/i], 2).join(" "),
    ].filter(Boolean).join(" ").slice(0, 420),
    suspensions: snippets(text, [/suspension/i, /suspended/i, /ban/i], 3),
    tacticalNotes: snippets(text, [/tactical/i, /formation/i, /press/i, /transition/i, /midfield/i], 4),
    teamNews: snippets(text, [/team news/i, /squad/i, /lineup/i, /availability/i], 4),
    venue: text.toLowerCase().includes(matchRecord.userInput.venue.toLowerCase()) ? matchRecord.userInput.venue : firstMatch(text, [/Venue[:\s]+([^.\n]+)/i]),
  };
  const extractedFacts: ExtractedFact[] = [
    ...fact("fixture", draft.fixture, candidate, 72),
    ...fact("date", draft.date, candidate, 64),
    ...fact("kickoffTime", draft.kickoffTime, candidate, 64),
    ...fact("venue", draft.venue, candidate, 68),
    ...fact("competition", draft.competition, candidate, 65),
    ...fact("round", draft.round, candidate, 62),
    ...listFacts("teamNews", draft.teamNews, candidate, 58),
    ...listFacts("injuries", draft.injuries, candidate, 58),
    ...listFacts("suspensions", draft.suspensions, candidate, 58),
    ...listFacts("currentForm", draft.recentForm, candidate, 55),
    ...listFacts("tacticalNotes", draft.tacticalNotes, candidate, 54),
    ...listFacts("managerQuotes", draft.managerQuotes, candidate, 52),
    ...fact("finalScore", draft.finalScore, candidate, 70),
    ...listFacts("goalscorers", draft.goalscorers, candidate, 62),
    ...listFacts("cards", draft.cards, candidate, 56),
    ...listFacts("keyEvents", draft.keyEvents, candidate, 58),
    ...fact("extraTime", draft.extraTime ? "true" : "", candidate, 60),
    ...fact("penalties", draft.penalties ? "true" : "", candidate, 60),
    ...fact("matchStatus", draft.matchStatus, candidate, 64),
  ];

  return {
    ...draft,
    facts: extractedFacts,
    factsConfidence: confidenceFromFacts(draft),
  };
}

export function normaliseExtractedFacts(extractedFacts: ExtractedSourceFacts[]) {
  return extractedFacts;
}

export function dedupeExtractedFacts(facts: ExtractedFact[]) {
  const seen = new Set<string>();
  return facts.filter((item) => {
    const key = `${item.field}:${item.sourceId}:${item.value.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function attachFactsToEvidenceSnapshot<T extends { extractedFacts?: ExtractedFact[] }>(_matchId: string, facts: ExtractedFact[], snapshot: T) {
  return {
    ...snapshot,
    extractedFacts: dedupeExtractedFacts([...(snapshot.extractedFacts ?? []), ...facts]),
  };
}

export const factExtractionService = {
  attachFactsToEvidenceSnapshot,
  dedupeExtractedFacts,
  extractFactsFromSource,
  normaliseExtractedFacts,
};
