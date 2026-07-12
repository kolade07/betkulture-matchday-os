import type { Match, ShepherdInterpretation } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";

type InterpretationPanelProps = {
  interpretation: ShepherdInterpretation;
  match?: Match;
};

export function InterpretationPanel({ interpretation, match }: InterpretationPanelProps) {
  const fixture = match ? `${match.homeTeam} vs ${match.awayTeam}` : "Selected fixture";

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Plain-language interpretation
          </p>
          <h2 className="mt-1 text-xl font-bold text-stone-950">{fixture}</h2>
        </div>
        <StatusPill tone="stone">check against team news</StatusPill>
      </div>

      <div className="mt-5 rounded-md border border-stone-200 bg-stone-50 p-4">
        <p className="text-sm font-semibold text-stone-950">signal suggests</p>
        <p className="mt-2 text-sm leading-6 text-stone-700">
          {interpretation.plainLanguageRead} This could point to a useful editorial
          read, not a certainty claim.
        </p>
      </div>

      <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-950">main warning</p>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          check against team news before moving this into an article. Do not state outcomes
          as certain.
        </p>
      </div>

      <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-sm font-semibold text-emerald-950">
          Responsible angle summary
        </p>
        <p className="mt-2 text-sm leading-6 text-emerald-900">
          {interpretation.responsibleAngleSummary}
        </p>
      </div>
    </section>
  );
}
