type OutlineItem = {
  heading: string;
  note: string;
  status: "drafted" | "needs polish" | "ready";
};

type ArticleOutlineProps = {
  activeHeading?: string;
  items: OutlineItem[];
  onSelect?: (heading: string) => void;
};

const statusClass: Record<OutlineItem["status"], string> = {
  drafted: "bg-stone-100 text-stone-700",
  "needs polish": "bg-amber-50 text-amber-800",
  ready: "bg-emerald-50 text-emerald-800",
};

export function ArticleOutline({ activeHeading, items, onSelect }: ArticleOutlineProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-stone-950">Article Outline</h2>

      <div className="mt-5 space-y-3">
        {items.map((item, index) => (
          <button
            className={[
              "w-full rounded-md border p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40",
              activeHeading === item.heading
                ? "border-emerald-700 bg-emerald-50"
                : "border-stone-200 bg-stone-50",
            ].join(" ")}
            key={item.heading}
            onClick={() => onSelect?.(item.heading)}
            type="button"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Section {index + 1}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-stone-950">{item.heading}</h3>
              </div>
              <span
                className={[
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                  statusClass[item.status],
                ].join(" ")}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-600">{item.note}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
