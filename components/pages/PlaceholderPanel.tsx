import { StatusPill } from "@/components/shared/StatusPill";

type PlaceholderPanelProps = {
  items: string[];
  status?: string;
};

export function PlaceholderPanel({ items, status = "Placeholder" }: PlaceholderPanelProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-stone-950">Workspace Preview</h2>
        <StatusPill tone="amber">{status}</StatusPill>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {items.map((item) => (
          <div className="rounded-md border border-stone-200 bg-stone-50 p-4" key={item}>
            <p className="text-sm font-medium text-stone-900">{item}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
