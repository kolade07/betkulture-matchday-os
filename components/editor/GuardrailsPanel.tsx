import type { ScanResult } from "@/lib/guardrails";
import { StatusPill } from "@/components/shared/StatusPill";

type GuardrailsPanelProps = {
  scan: ScanResult;
};

const toneByStatus = {
  fail: "red",
  pass: "green",
  warning: "amber",
} as const;

export function GuardrailsPanel({ scan }: GuardrailsPanelProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Guardrails</h2>
        <StatusPill tone={toneByStatus[scan.status]}>{scan.status}</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {scan.checks.map((check) => (
          <article
            className="rounded-md border border-stone-200 bg-stone-50 p-4"
            key={check.id}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-stone-950">{check.label}</h3>
              <StatusPill tone={toneByStatus[check.status]}>{check.status}</StatusPill>
            </div>
            <p className="mt-2 text-sm leading-6 text-stone-600">{check.message}</p>
            {check.matches.length > 0 ? (
              <p className="mt-2 text-xs font-medium text-stone-500">
                Review: {check.matches.join(", ")}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
