import type { Match } from "@/lib/types";
import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import { getNextWorkflowStep, getRouteForWorkflowStep } from "@/lib/workflow";

type TodayFixturesProps = {
  matches: Match[];
};

function formatKickoff(kickoffAt: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(kickoffAt));
}

function getMatchWorkflowHref(match: Match) {
  return getRouteForWorkflowStep(
    match.workflowStep ?? getNextWorkflowStep(match.status),
    match.id,
  );
}

export function TodayFixtures({ matches }: TodayFixturesProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-200 px-5 py-4">
        <h2 className="text-base font-semibold text-stone-950">Today Fixtures</h2>
      </div>
      <div className="divide-y divide-stone-200">
        {matches.map((match) => (
          <a
            className="grid gap-3 px-5 py-4 transition hover:bg-stone-50 sm:grid-cols-[1fr_auto] sm:items-center"
            href={getMatchWorkflowHref(match)}
            key={match.id}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-stone-950">
                {match.homeTeam} vs {match.awayTeam}
              </p>
              <p className="mt-1 text-sm text-stone-600">
                {match.stage} · {match.venue}
              </p>
            </div>
            <div className="flex items-center gap-3 sm:justify-end">
              <span className="text-sm font-medium text-stone-600">
                {formatKickoff(match.kickoffAt)}
              </span>
              <StatusPill tone={getStatusTone(match.status)}>
                {match.status.replace("_", " ")}
              </StatusPill>
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Open →
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
