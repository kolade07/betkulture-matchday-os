"use client";

import { useMemo, useState } from "react";
import {
  ScorecardEntryCard,
  type ScorecardEntry,
} from "@/components/scorecard/ScorecardEntryCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusPill } from "@/components/shared/StatusPill";

type ScorecardListProps = {
  entries: ScorecardEntry[];
};

type FilterValue = {
  atgStatus: string;
  btgStatus: string;
  matchId: string;
};

const initialFilters: FilterValue = {
  atgStatus: "all",
  btgStatus: "all",
  matchId: "all",
};

function getUniqueValues(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

export function ScorecardList({ entries }: ScorecardListProps) {
  const [filters, setFilters] = useState<FilterValue>(initialFilters);
  const matchOptions = useMemo(
    () =>
      entries.map((entry) => ({
        id: entry.scorecard.matchId,
        label: entry.matchLabel,
      })),
    [entries],
  );
  const btgStatuses = useMemo(
    () => getUniqueValues(entries.map((entry) => entry.btgStatus)),
    [entries],
  );
  const atgStatuses = useMemo(
    () => getUniqueValues(entries.map((entry) => entry.atgStatus)),
    [entries],
  );
  const filteredEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (filters.matchId === "all" || entry.scorecard.matchId === filters.matchId) &&
          (filters.btgStatus === "all" || entry.btgStatus === filters.btgStatus) &&
          (filters.atgStatus === "all" || entry.atgStatus === filters.atgStatus),
      ),
    [entries, filters],
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Public scorecard
          </p>
          <h1 className="mt-2 text-2xl font-bold text-stone-950">
            Matchday learning memory
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            A reader-facing record of how pre-match reads and post-match reviews
            are refined over time.
          </p>
        </div>
        <StatusPill tone="stone">{entries.length} entries</StatusPill>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          description="No scorecard memory has been published yet. Return to the public hub to follow the match slate."
          primaryAction={{ href: "/public-hub", label: "Back to Public Hub" }}
          secondaryAction={{ href: "/public-hub#match-slate", label: "Open Match Slate" }}
          title="No scorecard entry yet"
        />
      ) : null}

      {entries.length > 0 ? (
      <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="space-y-2">
            <span className="text-sm font-semibold text-stone-700">Match</span>
            <select
              className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => setFilters({ ...filters, matchId: event.target.value })}
              value={filters.matchId}
            >
              <option value="all">All matches</option>
              {matchOptions.map((match) => (
                <option key={match.id} value={match.id}>
                  {match.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-stone-700">BTG status</span>
            <select
              className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => setFilters({ ...filters, btgStatus: event.target.value })}
              value={filters.btgStatus}
            >
              <option value="all">All BTG statuses</option>
              {btgStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-stone-700">ATG status</span>
            <select
              className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => setFilters({ ...filters, atgStatus: event.target.value })}
              value={filters.atgStatus}
            >
              <option value="all">All ATG statuses</option>
              {atgStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      ) : null}

      {entries.length > 0 && filteredEntries.length === 0 ? (
        <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600 shadow-sm">
          No scorecard entries match these filters.
        </div>
      ) : null}

      {filteredEntries.map((entry) => (
        <ScorecardEntryCard entry={entry} key={entry.scorecard.id} />
      ))}
    </section>
  );
}
