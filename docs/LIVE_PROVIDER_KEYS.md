# BetKulture Matchday OS Live Provider Keys

Use this provider stack to move source-sensitive outputs from `revise` toward publish-ready without weakening responsible-content checks.

## Recommended Minimum

1. `OPENAI_API_KEY`
   - Enables the AI intelligence layer to refine the deterministic evidence brief.
   - Keep server-only.

2. `API_FOOTBALL_KEY` or `API_SPORTS_KEY`
   - Primary sports-data provider for fixture verification, venue, kickoff, match status, final score, lineups, injuries, and recent team results.
   - Default host: `v3.football.api-sports.io`.
   - Optional override: `API_FOOTBALL_HOST`.

3. `NEWS_API_KEY` and/or `GNEWS_API_KEY`
   - Editorial discovery for team news, current form, previews, match reports, and post-match sourcing.
   - Use both if possible. If only one is available, the app will still run and mark missing coverage honestly.

4. `FOOTBALL_DATA_API_KEY`
   - Lightweight fixture/status fallback.
   - Useful when API-Football has gaps for a competition or date.

## Optional Source Discovery

- `RESEARCH_RSS_FEEDS`
  - Comma-separated feeds from official federations, teams, FIFA pages, or trusted sports publishers.

- `RESEARCH_SITEMAPS`
  - Comma-separated sitemaps for official or trusted publisher domains.

## Vercel Variables

Add these in Vercel Project Settings -> Environment Variables for Production, Preview, and Development where needed:

```env
OPENAI_API_KEY=
API_FOOTBALL_KEY=
API_SPORTS_KEY=
API_FOOTBALL_HOST=v3.football.api-sports.io
FOOTBALL_DATA_API_KEY=
NEWS_API_KEY=
GNEWS_API_KEY=
RESEARCH_RSS_FEEDS=
RESEARCH_SITEMAPS=
```

Never expose these as `NEXT_PUBLIC_*` values.

## Expected Product Behaviour

- If sports-data keys are missing, fixture/team-news/form gaps remain visible and outputs stay in `revise`.
- If news keys are missing, team-news and current-form checks remain visible.
- If `OPENAI_API_KEY` is missing, the deterministic intelligence brief still works, but outputs are less nuanced.
- Publishing remains blocked when source freshness, final score, banned phrase, or critical factual checks fail.
