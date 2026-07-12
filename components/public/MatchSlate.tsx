import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import type { Match } from "@/lib/types";

type MatchSlateProps = {
  matches: Match[];
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function MatchSlate({ matches }: MatchSlateProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm" id="match-slate">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Match slate
          </p>
          <h2 className="mt-1 text-base font-semibold text-stone-950">
            World Cup 2026 fixtures
          </h2>
        </div>
        <StatusPill tone="stone">{matches.length} fixtures</StatusPill>
      </div>

      <div className="divide-y divide-stone-200">
        {matches.map((match) => (
          <a
            className="grid gap-3 px-5 py-4 transition hover:bg-stone-50 sm:grid-cols-[5rem_minmax(0,1fr)_8rem_7rem]"
            href={`/match/${match.id}`}
            key={match.id}
          >
            <div>
              <p className="text-sm font-semibold text-stone-950">
                {formatDate(match.kickoffAt)}
              </p>
              <p className="text-xs text-stone-500">{formatTime(match.kickoffAt)}</p>
            </div>
            <div>
              <h3 className="font-semibold text-stone-950">
                {match.homeTeam} vs {match.awayTeam}
              </h3>
              <p className="mt-1 text-sm text-stone-600">{match.venue}</p>
            </div>
            <div className="sm:text-right">
              <StatusPill tone={getStatusTone(match.status)}>
                {match.status}
              </StatusPill>
            </div>
            <div className="text-sm font-semibold text-emerald-800 sm:text-right">
              Open match
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
