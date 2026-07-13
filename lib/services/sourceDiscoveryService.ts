import type { ArticleSourceObject, LiveSource, MatchRecord, ResearchPurpose, SourceCandidate } from "@/lib/masterWorkflow";
import { rssFeedService } from "@/lib/services/rssFeedService";
import { searchQueryBuilderService } from "@/lib/services/searchQueryBuilderService";
import { sitemapDiscoveryService } from "@/lib/services/sitemapDiscoveryService";
import { sourceRankingService } from "@/lib/services/sourceRankingService";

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

function now() {
  return new Date().toISOString();
}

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

function hostname(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

function sourceCandidate(input: Omit<SourceCandidate, "credibilityScore" | "matchRelevanceScore" | "retrievedAt">, matchRecord: MatchRecord): SourceCandidate {
  const draft: SourceCandidate = {
    ...input,
    credibilityScore: 0,
    matchRelevanceScore: 0,
    retrievedAt: now(),
  };
  return {
    ...draft,
    credibilityScore: sourceRankingService.rankSourceCredibility(draft),
    matchRelevanceScore: sourceRankingService.rankSourceRelevance(draft, matchRecord),
  };
}

export function discoverFromOfficialSources(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): SourceCandidate[] {
  const query = encodeURIComponent(`${matchRecord.userInput.teamA} ${matchRecord.userInput.teamB} ${matchRecord.userInput.tournament}`);
  const officialSearches = [
    `https://www.fifa.com/search?q=${query}`,
    `https://www.google.com/search?q=${query}%20official%20match%20centre`,
  ];

  return officialSearches.map((url, index) => sourceCandidate({
    allowedToFetch: !/google\.com/i.test(url),
    discoveredFrom: "official_registry",
    freshnessScore: 60,
    paywalled: false,
    publisher: hostname(url) || "Official registry",
    queryUsed: `${matchRecord.aiEnrichment.fixture} official match centre`,
    reasonSelected: /google\.com/i.test(url)
      ? "Search URL is retained as discovery guidance only and is not fetched."
      : "Official registry candidate for fixture verification.",
    requiresLogin: false,
    robotsStatus: "unknown",
    selectedForExtraction: false,
    sourceId: `official-${matchRecord.matchId}-${index + 1}`,
    sourceType: "official",
    title: `Official source candidate for ${matchRecord.aiEnrichment.fixture}`,
    url,
  }, matchRecord));
}

export async function discoverFromSearch(query: string, matchRecord: MatchRecord): Promise<SourceCandidate[]> {
  const key = process.env.NEWS_API_KEY;
  if (!key) return [];

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&pageSize=5&sortBy=publishedAt`;
    const response = await fetch(url, {
      headers: { "X-Api-Key": key },
      next: { revalidate: 1800 },
    });
    if (!response.ok) return [];
    const body = await response.json() as {
      articles?: Array<{ description?: string; publishedAt?: string; source?: { name?: string }; title?: string; url?: string }>;
    };

    return (body.articles ?? []).flatMap((article, index) => {
      if (!article.url) return [];
      return [sourceCandidate({
        allowedToFetch: true,
        discoveredFrom: "search",
        freshnessScore: article.publishedAt ? 80 : 45,
        paywalled: false,
        publisher: article.source?.name ?? hostname(article.url) ?? "News source",
        queryUsed: query,
        reasonSelected: article.description ?? "Discovered through configured News API search.",
        requiresLogin: false,
        robotsStatus: "unknown",
        selectedForExtraction: false,
        sourceId: `search-${matchRecord.matchId}-${Buffer.from(article.url).toString("base64url").slice(0, 12)}-${index}`,
        sourceType: "search_result",
        title: article.title ?? `Search candidate for ${query}`,
        url: article.url,
      }, matchRecord)];
    });
  } catch {
    return [];
  }
}

export async function discoverSourceCandidates(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
  const queries = searchQueryBuilderService.buildSearchQueries(matchRecord, researchPurpose);
  const searchCandidates = (await Promise.all(queries.slice(0, 6).map((query) => discoverFromSearch(query, matchRecord)))).flat();
  const official = discoverFromOfficialSources(matchRecord, researchPurpose);
  const rss = await rssFeedService.discoverFromRSS(matchRecord, researchPurpose);
  const sitemaps = await sitemapDiscoveryService.discoverFromSitemaps(matchRecord, researchPurpose);
  const manual = (matchRecord.userInput.sourceLinks ?? []).flatMap((url, index) => {
    if (!hostname(url)) return [];
    return [sourceCandidate({
      allowedToFetch: true,
      discoveredFrom: "manual",
      freshnessScore: 45,
      paywalled: false,
      publisher: hostname(url) || "Manual source",
      queryUsed: "User provided during match intake.",
      reasonSelected: "User-provided source candidate; requires source-grounding review before publishing.",
      requiresLogin: false,
      robotsStatus: "unknown",
      selectedForExtraction: false,
      sourceId: `manual-${matchRecord.matchId}-${index + 1}`,
      sourceType: "manual",
      title: `Manual source ${index + 1}`,
      url,
    }, matchRecord)];
  });

  const deduped = new Map<string, SourceCandidate>();
  [...official, ...rss, ...sitemaps, ...manual, ...searchCandidates].forEach((candidate) => {
    if (!deduped.has(candidate.url)) deduped.set(candidate.url, candidate);
  });

  return sourceRankingService.selectCandidatesForExtraction(Array.from(deduped.values()), matchRecord, 8);
}

export const sourceDiscoveryService = {
  discoverFromOfficialSources,
  discoverFromRSS: rssFeedService.discoverFromRSS,
  discoverFromSearch,
  discoverFromSitemaps: sitemapDiscoveryService.discoverFromSitemaps,
  discoverSourceCandidates,
  discoverSources,
};
