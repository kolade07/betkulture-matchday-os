import type { MatchIntakeState, SourceCheckKey } from "@/components/intake/MatchIntakeForm";
import { StatusPill } from "@/components/shared/StatusPill";

type MatchPreviewCardProps = {
  matchId: string;
  sourceCheckLabels: Record<SourceCheckKey, string>;
  value: MatchIntakeState;
};

function fieldValue(value: string, fallback: string) {
  return value.trim().length > 0 ? value : fallback;
}

export function MatchPreviewCard({
  matchId,
  sourceCheckLabels,
  value,
}: MatchPreviewCardProps) {
  const links = value.internalLinks
    .split("\n")
    .map((link) => link.trim())
    .filter(Boolean);

  const completedSourceChecks = Object.entries(value.sourceChecks)
    .filter(([, checked]) => checked)
    .map(([key]) => sourceCheckLabels[key as SourceCheckKey]);

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-950">Match Record Preview</h2>
          <p className="mt-1 text-xs font-medium text-stone-500">{matchId}</p>
        </div>
        <StatusPill tone={value.priorityTier === "S-tier" ? "amber" : "stone"}>
          {value.priorityTier}
        </StatusPill>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Fixture
          </p>
          <p className="mt-1 text-lg font-bold text-stone-950">
            {fieldValue(value.fixture, "Fixture pending")}
          </p>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-stone-500">Tournament</dt>
            <dd className="mt-1 text-stone-950">
              {fieldValue(value.tournament, "Tournament pending")}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-500">Round</dt>
            <dd className="mt-1 text-stone-950">{fieldValue(value.round, "Round pending")}</dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-500">Kickoff</dt>
            <dd className="mt-1 text-stone-950">
              {fieldValue(value.kickoff, "Kickoff pending")}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-500">Venue</dt>
            <dd className="mt-1 text-stone-950">{fieldValue(value.venue, "Venue pending")}</dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-500">Target geo</dt>
            <dd className="mt-1 text-stone-950">
              {fieldValue(value.targetGeo, "Geo pending")}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-stone-500">Priority score</dt>
            <dd className="mt-1 text-stone-950">{value.priorityScore}/100</dd>
          </div>
        </dl>

        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <p className="text-sm font-semibold text-stone-950">
            {fieldValue(value.contentAngle, "Primary content angle pending")}
          </p>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {fieldValue(value.keyNarrative, "Key narrative pending.")}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Audience relevance
          </p>
          <p className="mt-1 text-sm leading-6 text-stone-700">
            {fieldValue(value.audienceRelevance, "Audience relevance pending.")}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Internal links
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {links.length > 0 ? (
              links.map((link) => (
                <StatusPill key={link} tone="stone">
                  {link}
                </StatusPill>
              ))
            ) : (
              <StatusPill tone="stone">No links yet</StatusPill>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Source checks
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {completedSourceChecks.length > 0 ? (
              completedSourceChecks.map((label) => (
                <StatusPill key={label} tone="green">
                  {label}
                </StatusPill>
              ))
            ) : (
              <StatusPill tone="stone">Checks pending</StatusPill>
            )}
          </div>
        </div>

        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Responsible note
          </p>
          <p className="mt-2 text-sm leading-6 text-emerald-950">
            {fieldValue(value.responsibleNote, "Responsible note pending.")}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Operator proof note
          </p>
          <p className="mt-1 text-sm leading-6 text-stone-700">
            {fieldValue(value.operatorProofNote, "Operator proof note pending.")}
          </p>
        </div>
      </div>
    </section>
  );
}
