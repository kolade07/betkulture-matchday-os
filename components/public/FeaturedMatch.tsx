import { StatusPill } from "@/components/shared/StatusPill";
import type { Article, Match } from "@/lib/types";

type FeaturedMatchProps = {
  article?: Article;
  match: Match;
};

function formatKickoff(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function FeaturedMatch({ article, match }: FeaturedMatchProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Featured match
          </p>
          <h2 className="mt-2 text-2xl font-bold text-stone-950">
            {match.homeTeam} vs {match.awayTeam}
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {match.competition} · {match.stage} · {formatKickoff(match.kickoffAt)}
          </p>
        </div>
        <StatusPill tone={match.editorialPriority === "high" ? "amber" : "stone"}>
          {match.editorialPriority}
        </StatusPill>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <h3 className="text-base font-semibold text-stone-950">
            {article?.title ?? "Match preview preparing"}
          </h3>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            {article?.metaDescription ??
              "A measured fixture read will appear here once the public article is ready."}
          </p>
          <a
            className="bk-btn bk-btn-md mt-4 text-sm"
            href={`/match/${match.id}`}
          >
            Open match
          </a>
        </article>

        <div className="rounded-md border border-stone-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Venue
          </p>
          <p className="mt-2 text-sm font-semibold leading-6 text-stone-950">
            {match.venue}
          </p>
          <p className="mt-4 border-t border-stone-200 pt-4 text-xs leading-5 text-stone-600">
            {match.responsibleWording}
          </p>
        </div>
      </div>
    </section>
  );
}
