import { StatusPill } from "@/components/shared/StatusPill";
import type { OutputFormat } from "@/components/atomiser/AssetComposer";

type LivePreviewProps = {
  format: OutputFormat;
  output: string;
};

export function LivePreview({ format, output }: LivePreviewProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Live Preview</h2>
        <StatusPill tone="stone">{format}</StatusPill>
      </div>

      <div className="mt-5 rounded-lg border border-stone-200 bg-stone-950 p-4 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">
          Platform preview
        </p>
        <div className="mt-4 whitespace-pre-wrap text-sm leading-6">{output}</div>
      </div>
    </section>
  );
}
