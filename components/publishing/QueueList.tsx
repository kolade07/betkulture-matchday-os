import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";

export type QueueTab = "Today" | "Tomorrow" | "This Week";

export type QueueItem = {
  articleId: string;
  assetId: string;
  assetTitle: string;
  channel: string;
  format: string;
  id: string;
  owner: string;
  publishAt: string;
  status: "ready" | "needs_qa" | "queued" | "scheduled" | "published" | "held";
  time: string;
};

export type QueueGroup = {
  items: QueueItem[];
  label: QueueTab;
};

type QueueListProps = {
  items: QueueItem[];
  label: QueueTab;
  onMarkPublished: (item: QueueItem) => void;
  onMarkScheduled: (item: QueueItem) => void;
  onSchedule: (item: QueueItem) => void;
};

export function QueueList({
  items,
  label,
  onMarkPublished,
  onMarkScheduled,
  onSchedule,
}: QueueListProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-stone-950">Publishing</h2>
          <p className="mt-1 text-sm text-stone-600">{label}</p>
        </div>
        <StatusPill tone="stone">{items.length} items</StatusPill>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse text-left text-sm">
          <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Asset title</th>
              <th className="px-4 py-3">Format</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {items.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-sm text-stone-500" colSpan={7}>
                  No queue items match these filters.
                </td>
              </tr>
            ) : null}
            {items.map((item) => (
              <tr className="align-top transition hover:bg-stone-50" key={item.id}>
                <td className="px-4 py-4 font-medium text-stone-950">{item.time}</td>
                <td className="px-4 py-4">
                  <a
                    className="font-semibold text-stone-950 underline-offset-4 hover:text-emerald-800 hover:underline"
                    href={`/assets?assetId=${encodeURIComponent(item.assetId)}`}
                  >
                    {item.assetTitle}
                  </a>
                </td>
                <td className="px-4 py-4 text-stone-700">{item.format}</td>
                <td className="px-4 py-4 text-stone-700">{item.channel}</td>
                <td className="px-4 py-4 text-stone-700">{item.owner}</td>
                <td className="px-4 py-4">
                  <StatusPill tone={getStatusTone(item.status)}>{item.status}</StatusPill>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="h-8 rounded-md border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
                      onClick={() => onSchedule(item)}
                      type="button"
                    >
                      Schedule
                    </button>
                    <button
                      className="h-8 rounded-md border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
                      onClick={() => onMarkScheduled(item)}
                      type="button"
                    >
                      Mark scheduled
                    </button>
                    <button
                      className="h-8 rounded-md border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800"
                      onClick={() => onMarkPublished(item)}
                      type="button"
                    >
                      Mark published
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
