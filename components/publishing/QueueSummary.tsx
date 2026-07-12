import { StatusPill } from "@/components/shared/StatusPill";
import type { QueueGroup } from "@/components/publishing/QueueList";

type QueueSummaryProps = {
  groups: QueueGroup[];
};

export function QueueSummary({ groups }: QueueSummaryProps) {
  const items = groups.flatMap((group) => group.items);
  const needsQa = items.filter((item) => item.status === "held").length;
  const readyToSchedule = items.filter((item) => item.status === "queued").length;
  const communityHandoff = items.filter((item) =>
    ["WhatsApp", "Telegram", "Facebook"].includes(item.channel),
  ).length;

  const summaryItems = [
    {
      label: "Needs QA",
      value: needsQa,
      detail: "Held items waiting for review clearance.",
      tone: needsQa > 0 ? "amber" : "green",
    },
    {
      label: "Ready to Schedule",
      value: readyToSchedule,
      detail: "Queued items ready for release timing.",
      tone: readyToSchedule > 0 ? "amber" : "stone",
    },
    {
      label: "Community Handoff",
      value: communityHandoff,
      detail: "Community channel items needing operator coordination.",
      tone: communityHandoff > 0 ? "amber" : "stone",
    },
  ] as const;

  return (
    <aside className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Queue Summary</h2>
        <StatusPill tone="green">{items.length} total</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {summaryItems.map((item) => (
          <article
            className="rounded-md border border-stone-200 bg-stone-50 p-4"
            key={item.label}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-stone-950">{item.label}</h3>
              <StatusPill tone={item.tone}>{item.value}</StatusPill>
            </div>
            <p className="mt-2 text-sm leading-6 text-stone-600">{item.detail}</p>
          </article>
        ))}
      </div>
    </aside>
  );
}
