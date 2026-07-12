import type { Article, Match } from "@/lib/types";
import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import { getNextWorkflowStep, getRouteForWorkflowStep } from "@/lib/workflow";

type PriorityMatchesProps = {
  articles: Article[];
  matches: Match[];
};

function getMatchWorkflowHref(match: Match) {
  return getRouteForWorkflowStep(
    match.workflowStep ?? getNextWorkflowStep(match.status),
    match.id,
  );
}

export function PriorityMatches({ articles, matches }: PriorityMatchesProps) {
  const priorityMatches = matches.filter((match) => match.editorialPriority === "high");

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Priority Matches</h2>
        <StatusPill tone="amber">{priorityMatches.length} active</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {priorityMatches.map((match) => {
          const article = articles.find((item) => item.matchId === match.id);

          return (
            <a
              className="block rounded-md border border-stone-200 bg-stone-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
              href={getMatchWorkflowHref(match)}
              key={match.id}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-stone-950">
                    {match.homeTeam} vs {match.awayTeam}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {article?.title ?? "Article assignment pending"}
                  </p>
                </div>
                <StatusPill tone={getStatusTone(match.status)}>
                  {match.status.replace("_", " ")}
                </StatusPill>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Open →
              </p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
