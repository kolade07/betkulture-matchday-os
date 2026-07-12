"use client";

import { EmptyState } from "@/components/shared/EmptyState";
import { ScorecardList } from "@/components/scorecard/ScorecardList";
import type { ScorecardEntry } from "@/components/scorecard/ScorecardEntryCard";
import { useLocalData } from "@/hooks/useLocalData";
import { appRoutes } from "@/lib/routes";
import type { Article, ArticleStatus, ArticleType, ScorecardItem } from "@/lib/types";

function getArticleStatus(
  articles: Article[],
  matchId: string,
  type: ArticleType,
): ArticleStatus | "not_started" {
  return articles.find((article) => article.matchId === matchId && article.type === type)
    ?.status ?? "not_started";
}

function buildEntry({
  articles,
  getMatchLabel,
  scorecard,
}: {
  articles: Article[];
  getMatchLabel: (matchId: string) => string;
  scorecard: ScorecardItem;
}): ScorecardEntry {
  return {
    atgStatus: getArticleStatus(articles, scorecard.matchId, "ATG"),
    btgStatus: getArticleStatus(articles, scorecard.matchId, "BTG"),
    learningNote:
      scorecard.learningNote ??
      "Keep the next review focused on what the match taught readers about uncertainty.",
    matchLabel: getMatchLabel(scorecard.matchId),
    scorecard,
    whatFailed:
      scorecard.whatFailed?.length
        ? scorecard.whatFailed
        : ["The entry needs post-match evidence before the review can explain what changed."],
    whatHeld:
      scorecard.whatHeld?.length
        ? scorecard.whatHeld
        : ["The original public read gives readers a clear starting point for the match."],
  };
}

export function ScorecardWorkspace() {
  const { data: articles } = useLocalData("articles");
  const { data: matches } = useLocalData("matches");
  const { data: scorecards } = useLocalData("scorecard");

  function getMatchLabel(matchId: string) {
    const match = matches.find((item) => item.id === matchId);

    if (!match) {
      return matchId;
    }

    return `${match.homeTeam} vs ${match.awayTeam}`;
  }

  const entries = scorecards.map((scorecard) =>
    buildEntry({ articles, getMatchLabel, scorecard }),
  );

  if (entries.length === 0) {
    return (
      <EmptyState
        description="No scorecard memory exists yet. Open a match detail page or approve an ATG review to create one."
        primaryAction={{ href: appRoutes.publicHub, label: "Back to Public Hub" }}
        secondaryAction={{ href: `${appRoutes.publicHub}#match-slate`, label: "Open Match Slate" }}
        title="No scorecard entry yet"
      />
    );
  }

  return <ScorecardList entries={entries} />;
}
