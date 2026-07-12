import { AppIcon, type AppIconName } from "@/components/icons/AppIcon";

type KpiItem = {
  label:
    | "Active Matches"
    | "BTG Drafts Waiting"
    | "Assets in QA"
    | "ATG Reviews Pending";
  icon: AppIconName;
  value: number;
};

type ProductionKpisProps = {
  items: KpiItem[];
};

export function ProductionKpis({ items }: ProductionKpisProps) {
  return (
    <section aria-label="Production counts" className="bk-panel rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
      {items.map((item) => (
        <article
          className="bk-lift flex items-center gap-4 rounded-lg border border-stone-200 bg-white/90 p-4 shadow-sm"
          key={item.label}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <AppIcon className="h-6 w-6" name={item.icon} />
          </span>
          <span>
            <span className="block text-3xl font-bold text-stone-950">{item.value}</span>
            <span className="text-sm text-stone-600">{item.label}</span>
          </span>
        </article>
      ))}
      </div>
    </section>
  );
}
