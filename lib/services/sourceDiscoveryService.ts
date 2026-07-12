import type { ArticleSourceObject, LiveSource, MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";

export type DiscoveredSource = {
  sourceId: string;
  sourceType: LiveSource["sourceType"];
  title: string;
  url: string;
  publisher: string;
  text?: string;
  usedFor: string[];
  publishedAt?: string;
};

function fixture(matchRecord: MatchRecord) {
  return matchRecord.aiEnrichment.fixture || `${matchRecord.userInput.teamA} vs ${matchRecord.userInput.teamB}`;
}

function articleText(articleSourceObject?: ArticleSourceObject) {
  if (!articleSourceObject) return undefined;
  return [
    articleSourceObject.title,
    articleSourceObject.metaDescription,
    articleSourceObject.bodyText,
  ].filter(Boolean).join("\n\n");
}

export function discoverSources(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): DiscoveredSource[] {
  const base: DiscoveredSource[] = [
    {
      publisher: "BetKulture Matchday OS",
      sourceId: `internal-match-${matchRecord.matchId}`,
      sourceType: "internal",
      text: `${fixture(matchRecord)}. ${matchRecord.userInput.tournament}, ${matchRecord.userInput.round}. Kickoff ${matchRecord.userInput.matchDate} ${matchRecord.userInput.kickoffTime}. Venue ${matchRecord.userInput.venue}.`,
      title: "Match Intake Record",
      url: `internal://match-record/${matchRecord.matchId}`,
      usedFor: ["fixture", "competition", "round", "kickoff time", "venue"],
    },
    {
      publisher: "BetKulture Matchday OS",
      sourceId: `internal-enrichment-${matchRecord.matchId}`,
      sourceType: "internal",
      text: [
        matchRecord.aiEnrichment.contentAngle,
        matchRecord.aiEnrichment.keyBattle,
        matchRecord.aiEnrichment.whatCouldChangeTheRead,
        matchRecord.aiEnrichment.responsibleNote,
      ].join("\n"),
      title: "Match Enrichment",
      url: `internal://match-enrichment/${matchRecord.matchId}`,
      usedFor: ["editorial angle", "responsible note", "uncertainty angle"],
    },
  ];

  if (matchRecord.shepherdData) {
    base.push({
      publisher: "BetKulture Matchday OS",
      sourceId: `internal-shepherd-${matchRecord.matchId}`,
      sourceType: "internal",
      text: matchRecord.shepherdData.matchSummary?.editorialLead ?? matchRecord.shepherdData.summary.editorialTakeaways.join("\n"),
      title: "Shepherd Interpretation",
      url: `internal://shepherd/${matchRecord.matchId}`,
      usedFor: ["Shepherd interpretation", "model-supported angle", "main warning"],
    });
  }

  if (matchRecord.articleBrief) {
    base.push({
      publisher: "BetKulture Matchday OS",
      sourceId: `internal-brief-${matchRecord.articleBrief.briefId}`,
      sourceType: "internal",
      text: [
        matchRecord.articleBrief.seoTitle,
        matchRecord.articleBrief.matchContext,
        matchRecord.articleBrief.shepherdSummary,
        matchRecord.articleBrief.whatCouldChangeTheRead,
      ].join("\n"),
      title: "Article Brief",
      url: `internal://article-brief/${matchRecord.articleBrief.briefId}`,
      usedFor: ["article brief", "SEO direction", "writer notes"],
    });
  }

  const sourceObjectText = articleText(matchRecord.articleSourceObject);
  if (sourceObjectText) {
    base.push({
      publisher: "BetKulture Matchday OS",
      sourceId: `internal-source-${matchRecord.articleSourceObject?.sourceObjectId}`,
      sourceType: "internal",
      text: sourceObjectText,
      title: "Article Source Object",
      url: `internal://article-source/${matchRecord.articleSourceObject?.sourceObjectId}`,
      usedFor: ["social atomisation", "article source object"],
    });
  }

  const userSources = (matchRecord.userInput.sourceLinks ?? []).map((url, index): DiscoveredSource => ({
    publisher: "User provided",
    sourceId: `user-source-${matchRecord.matchId}-${index + 1}`,
    sourceType: "user_provided",
    text: `${fixture(matchRecord)} user-provided source. Verify contents before publishing.`,
    title: `User source ${index + 1}`,
    url,
    usedFor: [researchPurpose, "manual source check"],
  }));

  return [...base, ...userSources];
}

export const sourceDiscoveryService = {
  discoverSources,
};
