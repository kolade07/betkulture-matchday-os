import "server-only";

import type { MatchRecord, SourceCandidate } from "@/lib/masterWorkflow";

const officialHints = [
  "fifa.com",
  "the-afc.com",
  "cafonline.com",
  "concacaf.com",
  "uefa.com",
  "conmebol.com",
  "thefa.com",
  "cbf.com.br",
  "ussoccer.com",
  "canadasoccer.com",
  "fff.fr",
];

const reputableSportsHints = [
  "espn",
  "bbc",
  "skysports",
  "theguardian",
  "reuters",
  "apnews",
  "goal.com",
  "fotmob",
  "sofascore",
  "transfermarkt",
];

function includesAny(text: string, values: string[]) {
  const lower = text.toLowerCase();
  return values.some((value) => lower.includes(value));
}

export function rankSourceCredibility(candidate: Pick<SourceCandidate, "publisher" | "sourceType" | "url">) {
  if (candidate.sourceType === "official" || includesAny(candidate.url, officialHints)) return 95;
  if (candidate.sourceType === "data_provider") return 90;
  if (candidate.sourceType === "rss" || candidate.sourceType === "sitemap") return 78;
  if (candidate.sourceType === "news" || includesAny(`${candidate.publisher} ${candidate.url}`, reputableSportsHints)) return 70;
  if (candidate.sourceType === "manual") return 55;
  return 40;
}

export function rankSourceRelevance(candidate: Pick<SourceCandidate, "title" | "url" | "queryUsed">, matchRecord: MatchRecord) {
  const haystack = `${candidate.title} ${candidate.url} ${candidate.queryUsed}`.toLowerCase();
  const checks = [
    matchRecord.userInput.teamA,
    matchRecord.userInput.teamB,
    matchRecord.userInput.tournament,
    matchRecord.userInput.round,
  ].filter(Boolean);
  return Math.min(100, 25 + checks.reduce((score, value) => score + (haystack.includes(value.toLowerCase()) ? 18 : 0), 0));
}

export function selectCandidatesForExtraction(candidates: SourceCandidate[], matchRecord: MatchRecord, limit = 5) {
  return candidates
    .map((candidate) => {
      const credibilityScore = candidate.credibilityScore || rankSourceCredibility(candidate);
      const matchRelevanceScore = candidate.matchRelevanceScore || rankSourceRelevance(candidate, matchRecord);
      const selectedForExtraction =
        candidate.allowedToFetch &&
        candidate.robotsStatus !== "disallowed" &&
        !candidate.requiresLogin &&
        !candidate.paywalled &&
        credibilityScore >= 55 &&
        matchRelevanceScore >= 45;
      return {
        ...candidate,
        credibilityScore,
        matchRelevanceScore,
        reasonSelected: selectedForExtraction
          ? "Credible and relevant enough for fact extraction."
          : candidate.reasonSelected || "Kept as a candidate but not selected for extraction.",
        selectedForExtraction,
      };
    })
    .sort((a, b) => (b.credibilityScore + b.matchRelevanceScore + b.freshnessScore) - (a.credibilityScore + a.matchRelevanceScore + a.freshnessScore))
    .slice(0, limit);
}

export const sourceRankingService = {
  rankSourceCredibility,
  rankSourceRelevance,
  selectCandidatesForExtraction,
};
