import type { MatchRecord, SocialAsset } from "@/lib/masterWorkflow";

export type TrendContext = {
  cautionNotes: string[];
  platform: SocialAsset["platform"];
  platformMood: string;
  source: "manual" | "unavailable";
  topicClusters: string[];
  trendingTopics: string[];
};

function runTrendContextEngine(matchRecord: MatchRecord, platform: SocialAsset["platform"], manualTopics: string[] = []): TrendContext {
  if (manualTopics.length > 0) {
    return {
      cautionNotes: ["Manual trend context supplied by the operator; verify before publishing."],
      platform,
      platformMood: "manual operator context",
      source: "manual",
      topicClusters: manualTopics,
      trendingTopics: manualTopics,
    };
  }

  return {
    cautionNotes: [`No live ${platform} trend integration is connected. Use match facts, Shepherd interpretation, and human review.`],
    platform,
    platformMood: "trend data unavailable",
    source: "unavailable",
    topicClusters: [matchRecord.aiEnrichment.fixture, matchRecord.userInput.tournament, matchRecord.aiEnrichment.bettingIqConcept],
    trendingTopics: [],
  };
}

export const trendContextService = {
  acceptManualTrendInput(matchRecord: MatchRecord, platform: SocialAsset["platform"], topics: string[]) {
    return runTrendContextEngine(matchRecord, platform, topics);
  },
  createPlatformConversationNotes(context: TrendContext) {
    return context.source === "unavailable"
      ? [`Trend context unavailable for ${context.platform}; rely on verified match context.`]
      : context.topicClusters.map((topic) => `Manual trend angle: ${topic}`);
  },
  fetchTrendContext(platform: SocialAsset["platform"], matchRecord: MatchRecord) {
    return runTrendContextEngine(matchRecord, platform);
  },
  runTrendContextEngine,
  summarizeTrendAngles(context: TrendContext) {
    return context.trendingTopics.length
      ? context.trendingTopics.join(", ")
      : "Trend data unavailable; no live topics were used.";
  },
};
