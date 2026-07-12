import { StatusPill } from "@/components/shared/StatusPill";
import { AppIcon } from "@/components/icons/AppIcon";
import type { ArticleStatus, AssetStatus } from "@/lib/types";

export type ReviewContentType = "article" | "asset";

export type ReviewQueueItem = {
  contentType: ReviewContentType;
  id: string;
  label: string;
  meta: string;
  status: ArticleStatus | AssetStatus;
};

type ReviewQueueProps = {
  items: ReviewQueueItem[];
  onRemove?: (item: ReviewQueueItem) => void;
  onSelect: (item: ReviewQueueItem) => void;
  selectedId?: string;
};

export function ReviewQueue({ items, onRemove, onSelect, selectedId }: ReviewQueueProps) {
  return (
    <section className="max-h-[calc(100vh-180px)] overflow-hidden rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Review Queue</h2>
        <StatusPill tone="amber">{items.length} items</StatusPill>
      </div>

      <div className="mt-5 max-h-[calc(100vh-260px)] space-y-3 overflow-y-auto pr-1">
        {items.map((item) => {
          const selected = item.id === selectedId;

          return (
            <button
              className={[
                "group w-full rounded-md border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm",
                selected
                  ? "border-orange-400 bg-orange-50"
                  : "border-stone-200 bg-stone-50 hover:bg-orange-50/70",
              ].join(" ")}
              key={`${item.contentType}-${item.id}`}
              onClick={() => onSelect(item)}
              type="button"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-950">{item.label}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-stone-500">
                    {item.contentType} · {item.meta}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize leading-none text-amber-800">
                    {item.status.replace("_", " ")}
                  </span>
                  {item.contentType === "asset" && onRemove ? (
                    <span
                      aria-label="Remove from QA review"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-stone-400 opacity-70 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onRemove(item);
                      }}
                      role="button"
                      title="Remove from review queue"
                    >
                      <AppIcon className="h-4 w-4" name="delete" />
                    </span>
                  ) : null}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
