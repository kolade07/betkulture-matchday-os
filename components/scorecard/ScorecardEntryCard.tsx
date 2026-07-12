import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import type { ArticleStatus, ScorecardItem } from "@/lib/types";

export type ScorecardEntry = {
  atgStatus: ArticleStatus | "not_started";
  btgStatus: ArticleStatus | "not_started";
  learningNote: string;
  matchLabel: string;
  scorecard: ScorecardItem;
  whatFailed: string[];
  whatHeld: string[];
};

type ScorecardEntryCardProps = {
  entry: ScorecardEntry;
};

function formatStatus(status: ScorecardEntry["atgStatus"]) {
  return status.replaceAll("_", " ");
}

export function ScorecardEntryCard({ entry }: ScorecardEntryCardProps) {
  return (
    <a
      className="block rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40"
      href={`/match/${entry.scorecard.matchId}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Match
          </p>
          <h2 className="mt-2 text-xl font-semibold text-stone-950">
            {entry.matchLabel}
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {entry.scorecard.summary}
          </p>
          <p className="mt-3 text-sm font-semibold text-emerald-800">Open match</p>
        </div>
        <StatusPill tone={getStatusTone(entry.scorecard.status)}>
          {entry.scorecard.status}
        </StatusPill>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            BTG status
          </p>
          <div className="mt-2">
            <StatusPill tone={getStatusTone(entry.btgStatus)}>
              {formatStatus(entry.btgStatus)}
            </StatusPill>
          </div>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            ATG status
          </p>
          <div className="mt-2">
            <StatusPill tone={getStatusTone(entry.atgStatus)}>
              {formatStatus(entry.atgStatus)}
            </StatusPill>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <section className="rounded-md border border-stone-200 p-4">
          <h3 className="text-sm font-semibold text-stone-950">What held</h3>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-stone-600">
            {entry.whatHeld.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-md border border-stone-200 p-4">
          <h3 className="text-sm font-semibold text-stone-950">What failed</h3>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-stone-600">
            {entry.whatFailed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
          <h3 className="text-sm font-semibold text-emerald-950">Learning note</h3>
          <p className="mt-2 text-sm leading-6 text-emerald-900">
            {entry.learningNote}
          </p>
        </section>
      </div>

      <div className="mt-5 border-t border-stone-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Responsible note
        </p>
        <p className="mt-2 text-xs leading-5 text-stone-600">
          {entry.scorecard.responsibleWording}
        </p>
      </div>
    </a>
  );
}
