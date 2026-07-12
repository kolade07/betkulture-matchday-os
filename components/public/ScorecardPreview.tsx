import { StatusPill } from "@/components/shared/StatusPill";
import type { Match, ScorecardItem } from "@/lib/types";

type ScorecardPreviewProps = {
  matches: Match[];
  scorecards: ScorecardItem[];
};

function getMatchLabel(matches: Match[], matchId: string) {
  const match = matches.find((item) => item.id === matchId);

  if (!match) {
    return matchId;
  }

  return `${match.homeTeam} vs ${match.awayTeam}`;
}

export function ScorecardPreview({ matches, scorecards }: ScorecardPreviewProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Scorecard preview
          </p>
          <h2 className="mt-2 text-base font-semibold text-stone-950">
            Match memory, kept simple
          </h2>
        </div>
        <a
          className="inline-flex h-10 items-center rounded-md border border-stone-300 px-4 text-sm font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
          href="/scorecard"
        >
          Open scorecard
        </a>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {scorecards.slice(0, 4).map((scorecard) => (
          <article className="rounded-md border border-stone-200 p-4" key={scorecard.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {getMatchLabel(matches, scorecard.matchId)}
                </p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-stone-950">
                  {scorecard.headline}
                </h3>
              </div>
              <StatusPill tone={scorecard.status === "published" ? "green" : "stone"}>
                {scorecard.status}
              </StatusPill>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-600">{scorecard.summary}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
