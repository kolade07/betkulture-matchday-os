import "server-only";

import type { MatchRecord, ResearchPurpose, SourceCandidate } from "@/lib/masterWorkflow";
import { sourceRankingService } from "@/lib/services/sourceRankingService";

function configuredFeeds() {
  return (process.env.RESEARCH_RSS_FEEDS ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

function candidateId(matchId: string, index: number) {
  return `rss-${matchId}-${index + 1}`;
}

export async function discoverFromRSS(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<SourceCandidate[]> {
  const feeds = configuredFeeds();
  if (!feeds.length) return [];

  return feeds.flatMap((url, index) => {
    let hostname = "";
    try {
      hostname = new URL(url).hostname;
    } catch {
      return [];
    }
    const candidate: SourceCandidate = {
      allowedToFetch: true,
      credibilityScore: 0,
      discoveredFrom: "rss",
      freshnessScore: 60,
      matchRelevanceScore: 0,
      paywalled: false,
      publisher: hostname,
      queryUsed: `${matchRecord.aiEnrichment.fixture} ${researchPurpose}`,
      reasonSelected: "Configured RSS feed candidate for autonomous research.",
      requiresLogin: false,
      retrievedAt: new Date().toISOString(),
      robotsStatus: "unknown",
      selectedForExtraction: false,
      sourceId: candidateId(matchRecord.matchId, index),
      sourceType: "rss",
      title: `Configured RSS source: ${hostname}`,
      url,
    };
    return {
      ...candidate,
      credibilityScore: sourceRankingService.rankSourceCredibility(candidate),
      matchRelevanceScore: sourceRankingService.rankSourceRelevance(candidate, matchRecord),
    };
  });
}

export const rssFeedService = {
  discoverFromRSS,
};
