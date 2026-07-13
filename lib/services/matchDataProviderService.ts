import "server-only";

import type { LiveSource, MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";

type ProviderFetchResult = {
  data: Record<string, unknown>;
  note: string;
  provider: string;
  sources: LiveSource[];
  status: "available" | "missing_key" | "failed";
};

type ApiFootballFixture = {
  fixture?: {
    date?: string;
    id?: number;
    status?: { long?: string; short?: string };
    timestamp?: number;
    venue?: { city?: string; name?: string };
  };
  goals?: { away?: number | null; home?: number | null };
  league?: { name?: string; round?: string; season?: number };
  score?: {
    extratime?: { away?: number | null; home?: number | null };
    fulltime?: { away?: number | null; home?: number | null };
    penalty?: { away?: number | null; home?: number | null };
  };
  teams?: {
    away?: { id?: number; name?: string };
    home?: { id?: number; name?: string };
  };
};

function now() {
  return new Date().toISOString();
}

function fixtureQuery(matchRecord: MatchRecord) {
  return `${matchRecord.userInput.teamA} ${matchRecord.userInput.teamB} ${matchRecord.userInput.tournament}`;
}

function compact(values: Array<string | undefined | null>) {
  return Array.from(new Set(values.map((value) => value?.trim()).filter(Boolean) as string[]));
}

function includesTeamPair(text: string, matchRecord: MatchRecord) {
  const lower = text.toLowerCase();
  return lower.includes(matchRecord.userInput.teamA.toLowerCase()) && lower.includes(matchRecord.userInput.teamB.toLowerCase());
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

function apiFootballConfig() {
  const key = process.env.API_FOOTBALL_KEY || process.env.API_SPORTS_KEY;
  const host = process.env.API_FOOTBALL_HOST || "v3.football.api-sports.io";
  return { host, key };
}

async function fetchApiFootballPath<T>(path: string): Promise<T> {
  const { host, key } = apiFootballConfig();
  if (!key) throw new Error("API_FOOTBALL_KEY or API_SPORTS_KEY is not configured.");
  const url = `https://${host}${path}`;
  const headers: Record<string, string> = host.includes("rapidapi")
    ? { "x-rapidapi-host": host, "x-rapidapi-key": key }
    : { "x-apisports-key": key };
  const response = await fetch(url, { headers, next: { revalidate: 1800 } });
  if (!response.ok) throw new Error(`api-football returned ${response.status}`);
  return response.json() as Promise<T>;
}

function apiFootballUrl(path: string) {
  return `https://${apiFootballConfig().host}${path}`;
}

function summarizeFixtureForm(teamName: string, fixtures: ApiFootballFixture[]) {
  return fixtures.slice(0, 5).flatMap((item) => {
    const home = item.teams?.home?.name;
    const away = item.teams?.away?.name;
    const homeGoals = item.goals?.home;
    const awayGoals = item.goals?.away;
    if (!home || !away || homeGoals === undefined || awayGoals === undefined || homeGoals === null || awayGoals === null) return [];
    return [`${teamName} recent result: ${home} ${homeGoals}-${awayGoals} ${away}.`];
  });
}

async function fetchApiFootballData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<ProviderFetchResult> {
  const { key } = apiFootballConfig();
  if (!key) {
    return { data: {}, note: "API_FOOTBALL_KEY or API_SPORTS_KEY is not configured.", provider: "api-football", sources: [], status: "missing_key" };
  }

  try {
    const date = matchRecord.userInput.matchDate || new Date().toISOString().slice(0, 10);
    const timezone = process.env.API_FOOTBALL_TIMEZONE || "Africa/Lagos";
    const fixturePath = `/fixtures?date=${encodeURIComponent(date)}&timezone=${encodeURIComponent(timezone)}`;
    const fixtureBody = await fetchApiFootballPath<{ response?: ApiFootballFixture[] }>(fixturePath);
    const fixtures = fixtureBody.response ?? [];
    const fixture = fixtures.find((candidate) => includesTeamPair(JSON.stringify(candidate), matchRecord));
    const fixtureId = fixture?.fixture?.id;
    const teamIds = compact([
      fixture?.teams?.home?.id ? String(fixture.teams.home.id) : "",
      fixture?.teams?.away?.id ? String(fixture.teams.away.id) : "",
    ]);

    const [lineupsBody, injuriesBody, ...formBodies] = await Promise.all([
      fixtureId ? fetchApiFootballPath<{ response?: Array<Record<string, unknown>> }>(`/fixtures/lineups?fixture=${fixtureId}`).catch(() => ({ response: [] })) : Promise.resolve({ response: [] }),
      fixtureId ? fetchApiFootballPath<{ response?: Array<Record<string, unknown>> }>(`/injuries?fixture=${fixtureId}`).catch(() => ({ response: [] })) : Promise.resolve({ response: [] }),
      ...teamIds.map((teamId) => fetchApiFootballPath<{ response?: ApiFootballFixture[] }>(`/fixtures?team=${teamId}&last=5`).catch(() => ({ response: [] }))),
    ]);

    const lineups = lineupsBody.response ?? [];
    const injuries = injuriesBody.response ?? [];
    const currentForm = formBodies.flatMap((body, index) => summarizeFixtureForm(index === 0 ? matchRecord.userInput.teamA : matchRecord.userInput.teamB, body.response ?? []));
    const injuryNotes = injuries.slice(0, 8).flatMap((item) => {
      const player = typeof item.player === "object" && item.player ? String((item.player as Record<string, unknown>).name ?? "") : "";
      const team = typeof item.team === "object" && item.team ? String((item.team as Record<string, unknown>).name ?? "") : "";
      const reason = String(item.reason ?? item.type ?? "");
      if (!player && !team && !reason) return [];
      return [`${team}${player ? ` ${player}` : ""}${reason ? `: ${reason}` : ""}`.trim()];
    });
    const lineupNotes = lineups.slice(0, 4).flatMap((item) => {
      const team = typeof item.team === "object" && item.team ? String((item.team as Record<string, unknown>).name ?? "") : "";
      const formation = String(item.formation ?? "");
      return team ? [`${team}${formation ? ` listed shape: ${formation}` : " lineup data available"}.`] : [];
    });

    return {
      data: {
        apiFootballCurrentForm: currentForm,
        apiFootballFixture: fixture,
        apiFootballInjuries: injuryNotes,
        apiFootballLineups: lineupNotes,
      },
      note: fixture ? "Fixture matched in API-Football/API-Sports provider." : "API-Football/API-Sports responded, but no exact fixture match was found.",
      provider: "api-football",
      sources: [
        sourceFromProvider({
          id: `api-football-${matchRecord.matchId}-${Date.now()}`,
          note: fixture ? "Matched fixture, status, venue, score, lineups/injuries where available." : "Provider availability proof only; fixture still needs confirmation.",
          provider: "API-Football/API-Sports",
          purpose: researchPurpose,
          title: "API-Football fixture, lineups, injuries, and form lookup",
          url: apiFootballUrl(fixturePath),
        }),
      ],
      status: "available",
    };
  } catch (caught) {
    return {
      data: {},
      note: caught instanceof Error ? caught.message : "API-Football provider failed.",
      provider: "api-football",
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
    const mapped = articles.map((article) => ({ description: article.description, publishedAt: article.publishedAt, title: article.title, url: article.url }));
    const teamNewsNotes = mapped.flatMap((article) => /team news|lineup|line-up|squad|injur|fitness|suspension/i.test(`${article.title} ${article.description}`) ? [`${article.title}: ${article.description ?? "News source candidate for team-news review."}`] : []);
    const currentFormNotes = mapped.flatMap((article) => /form|recent|preview|last five|won|lost|draw/i.test(`${article.title} ${article.description}`) ? [`${article.title}: ${article.description ?? "News source candidate for form review."}`] : []);
    return {
      data: { currentFormNotes, newsArticles: mapped, teamNewsNotes },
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

async function fetchGNewsData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<ProviderFetchResult> {
  const key = process.env.GNEWS_API_KEY;
  if (!key) {
    return { data: {}, note: "GNEWS_API_KEY is not configured.", provider: "gnews", sources: [], status: "missing_key" };
  }

  try {
    const query = `${fixtureQuery(matchRecord)} team news preview`;
    const publicUrl = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=8`;
    const url = `${publicUrl}&apikey=${encodeURIComponent(key)}`;
    const response = await fetch(url, { next: { revalidate: 1800 } });
    if (!response.ok) throw new Error(`gnews returned ${response.status}`);
    const json = await response.json() as { articles?: Array<{ description?: string; publishedAt?: string; source?: { name?: string; url?: string }; title?: string; url?: string }> };
    const articles = (json.articles ?? []).map((article) => ({
      description: article.description,
      publishedAt: article.publishedAt,
      publisher: article.source?.name,
      title: article.title,
      url: article.url,
    }));
    const teamNewsNotes = articles.flatMap((article) => /team news|lineup|line-up|squad|injur|fitness|suspension/i.test(`${article.title} ${article.description}`) ? [`${article.title}: ${article.description ?? "GNews candidate for team-news review."}`] : []);
    const currentFormNotes = articles.flatMap((article) => /form|recent|preview|last five|won|lost|draw/i.test(`${article.title} ${article.description}`) ? [`${article.title}: ${article.description ?? "GNews candidate for form review."}`] : []);

    return {
      data: { currentFormNotes, gnewsArticles: articles, teamNewsNotes },
      note: articles.length ? "GNews returned current article candidates." : "GNews returned no article candidates.",
      provider: "gnews",
      sources: articles.map((article, index): LiveSource => ({
        credibilityStatus: "medium",
        freshnessStatus: "fresh",
        notes: article.description ?? "GNews source candidate from configured provider.",
        publishedAt: article.publishedAt,
        publisher: article.publisher ?? "GNews",
        retrievedAt: now(),
        sourceId: `gnews-${matchRecord.matchId}-${index + 1}`,
        sourceType: "news",
        title: article.title ?? `GNews source ${index + 1}`,
        url: article.url ?? publicUrl,
        usedFor: [researchPurpose, "team news", "current form", "match report"],
      })),
      status: "available",
    };
  } catch (caught) {
    return {
      data: {},
      note: caught instanceof Error ? caught.message : "GNews provider failed.",
      provider: "gnews",
      sources: [],
      status: "failed",
    };
  }
}

export async function fetchConfiguredProviderData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
  const results = await Promise.all([
    fetchApiFootballData(matchRecord, researchPurpose),
    fetchFootballData(matchRecord, researchPurpose),
    fetchNewsData(matchRecord, researchPurpose),
    fetchGNewsData(matchRecord, researchPurpose),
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
