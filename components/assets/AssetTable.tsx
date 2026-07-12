import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import type { AssetStatus } from "@/lib/types";

export type AssetTableRow = {
  id: string;
  asset: string;
  channel: string;
  editor: string;
  format: string;
  sourceArticle: string;
  status: AssetStatus;
  updated: string;
};

type AssetTableProps = {
  rows: AssetTableRow[];
  selectedAssetId: string;
  onSelect: (assetId: string) => void;
};

export function AssetTable({ onSelect, rows, selectedAssetId }: AssetTableProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-5 py-4">
        <h2 className="text-base font-semibold text-stone-950">Assets</h2>
        <StatusPill tone="stone">{rows.length} items</StatusPill>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Source Article</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Format</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Editor</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-sm text-stone-500" colSpan={7}>
                  No assets match these filters.
                </td>
              </tr>
            ) : null}
            {rows.map((row) => {
              const selected = row.id === selectedAssetId;

              return (
                <tr
                  className={[
                    "cursor-pointer transition hover:bg-stone-50",
                    selected ? "bg-emerald-50/70" : "bg-white",
                  ].join(" ")}
                  key={row.id}
                  onClick={() => onSelect(row.id)}
                >
                  <td className="px-4 py-4">
                    <button
                      className="text-left font-semibold text-stone-950"
                      onClick={() => onSelect(row.id)}
                      type="button"
                    >
                      {row.asset}
                    </button>
                  </td>
                  <td className="max-w-[18rem] px-4 py-4 text-stone-700">
                    <span className="line-clamp-2">{row.sourceArticle}</span>
                  </td>
                  <td className="px-4 py-4 text-stone-700">{row.channel}</td>
                  <td className="px-4 py-4 text-stone-700">{row.format}</td>
                  <td className="px-4 py-4">
                    <StatusPill tone={getStatusTone(row.status)}>{row.status}</StatusPill>
                  </td>
                  <td className="px-4 py-4 text-stone-700">{row.editor}</td>
                  <td className="px-4 py-4 text-stone-700">{row.updated}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
