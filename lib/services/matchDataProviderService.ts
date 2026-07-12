import "server-only";

import type { LiveSource, MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";

type ProviderFetchResult = {
  data: Record<string, unknown>;
  note: string;
  provider: string;
  sources: LiveSource[];
  status: "available" | "missing_key" | "failed";
};

function now() {
  return new Date().toISOString();
}

function fixtureQuery(matchRecord: MatchRecord) {
  return `${matchRecord.userInput.teamA} ${matchRecord.userInput.teamB} ${matchRecord.userInput.tournament}`;
}

function sourceFromProvider({
  id,
  note,
  provider,
  purpose,
  title,
  url,
}: {
  id: string;
  note: string;
  provider: string;
  purpose: ResearchPurpose;
  title: string;
  url: string;
}): LiveSource {
  return {
    credibilityStatus: "high",
    freshnessStatus: "fresh",
    notes: note,
    publisher: provider,
    retrievedAt: now(),
    sourceId: id,
    sourceType: "data_provider",
    title,
    url,
    usedFor: [purpose, "live data provider"],
  };
}

async function fetchFootballData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<ProviderFetchResult> {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) {
    return { data: {}, note: "FOOTBALL_DATA_API_KEY is not configured.", provider: "football-data", sources: [], status: "missing_key" };
  }

  try {
    const date = matchRecord.userInput.matchDate || new Date().toISOString().slice(0, 10);
    const url = `https://api.football-data.org/v4/matches?dateFrom=${encodeURIComponent(date)}&dateTo=${encodeURIComponent(date)}`;
    const response = await fetch(url, {
      headers: { "X-Auth-Token": key },
      next: { revalidate: 1800 },
    });
    if (!response.ok) throw new Error(`football-data returned ${response.status}`);
    const json = await response.json() as { matches?: Array<Record<string, unknown>> };
    const teamA = matchRecord.userInput.teamA.toLowerCase();
    const teamB = matchRecord.userInput.teamB.toLowerCase();
    const match = (json.matches ?? []).find((candidate) => {
      const text = JSON.stringify(candidate).toLowerCase();
      return text.includes(teamA) && text.includes(teamB);
    });
    return {
      data: match ? { footballDataMatch: match } : { footballDataMatchesChecked: json.matches?.length ?? 0 },
      note: match ? "Fixture found in configured football-data provider." : "Provider responded, but no exact fixture match was found.",
      provider: "football-data",
      sources: [
        sourceFromProvider({
          id: `football-data-${matchRecord.matchId}-${Date.now()}`,
          note: match ? "Matched by team names and date." : "Use as provider availability proof only; fixture still needs confirmation.",
          provider: "football-data",
          purpose: researchPurpose,
          title: "Football Data fixture lookup",
          url,
        }),
      ],
      status: "available",
    };
  } catch (caught) {
    return {
      data: {},
      note: caught instanceof Error ? caught.message : "Football data provider failed.",
      provider: "football-data",
      sources: [],
      status: "failed",
    };
  }
}

async function fetchNewsData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<ProviderFetchResult> {
  const key = process.env.NEWS_API_KEY;
  if (!key) {
    return { data: {}, note: "NEWS_API_KEY is not configured.", provider: "news-api", sources: [], status: "missing_key" };
  }

  try {
    const query = fixtureQuery(matchRecord);
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&pageSize=5&sortBy=publishedAt`;
    const response = await fetch(url, {
      headers: { "X-Api-Key": key },
      next: { revalidate: 1800 },
    });
    if (!response.ok) throw new Error(`news-api returned ${response.status}`);
    const json = await response.json() as { articles?: Array<{ title?: string; url?: string; source?: { name?: string }; publishedAt?: string; description?: string }> };
    const articles = json.articles ?? [];
    return {
      data: { newsArticles: articles.map((article) => ({ description: article.description, publishedAt: article.publishedAt, title: article.title, url: article.url })) },
      note: articles.length ? "News provider returned current article candidates." : "News provider returned no article candidates.",
      provider: "news-api",
      sources: articles.map((article, index): LiveSource => ({
        credibilityStatus: "medium",
        freshnessStatus: "fresh",
        notes: article.description ?? "News source candidate from configured provider.",
        publishedAt: article.publishedAt,
        publisher: article.source?.name ?? "News API",
        retrievedAt: now(),
        sourceId: `news-api-${matchRecord.matchId}-${index + 1}`,
        sourceType: "news",
        title: article.title ?? `News source ${index + 1}`,
        url: article.url ?? url,
        usedFor: [researchPurpose, "team news", "match report"],
      })),
      status: "available",
    };
  } catch (caught) {
    return {
      data: {},
      note: caught instanceof Error ? caught.message : "News provider failed.",
      provider: "news-api",
      sources: [],
      status: "failed",
    };
  }
}

export async function fetchConfiguredProviderData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
  const results = await Promise.all([
    fetchFootballData(matchRecord, researchPurpose),
    fetchNewsData(matchRecord, researchPurpose),
  ]);
  return {
    data: Object.assign({}, ...results.map((result) => result.data)),
    providerStatuses: results.map(({ note, provider, status }) => ({ note, provider, status })),
    sources: results.flatMap((result) => result.sources),
  };
}

export const matchDataProviderService = {
  fetchConfiguredProviderData,
};
