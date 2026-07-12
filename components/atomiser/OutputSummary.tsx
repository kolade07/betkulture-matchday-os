import { StatusPill } from "@/components/shared/StatusPill";
import type { OutputFormat } from "@/components/atomiser/AssetComposer";
import type { ScanResult } from "@/lib/guardrails";

type OutputSummaryProps = {
  activeFormat: OutputFormat;
  outputs: Record<OutputFormat, string>;
  scan: ScanResult;
};

const toneByStatus = {
  fail: "red",
  pass: "green",
  warning: "amber",
} as const;

export function OutputSummary({ activeFormat, outputs, scan }: OutputSummaryProps) {
  const readyCount = Object.values(outputs).filter((output) => output.trim().length > 0).length;

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Output Summary</h2>
        <StatusPill tone="green">{readyCount} assets</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {Object.keys(outputs).map((format) => (
          <div
            className="flex items-center justify-between gap-3 rounded-md border border-stone-200 bg-stone-50 px-3 py-2"
            key={format}
          >
            <span className="text-sm font-medium text-stone-700">{format}</span>
            <StatusPill tone={format === activeFormat ? "amber" : "stone"}>
              {format === activeFormat ? "Active" : "Ready"}
            </StatusPill>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-md border border-stone-200 bg-stone-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-stone-950">Guardrails</h3>
          <StatusPill tone={toneByStatus[scan.status]}>{scan.status}</StatusPill>
        </div>
        <div className="mt-3 space-y-2">
          {scan.checks.map((check) => (
            <div className="flex items-center justify-between gap-3" key={check.id}>
              <span className="text-sm text-stone-600">{check.label}</span>
              <StatusPill tone={toneByStatus[check.status]}>{check.status}</StatusPill>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
