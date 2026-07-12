import type { MatchIntakeState, SourceCheckKey } from "@/components/intake/MatchIntakeForm";
import { StatusPill } from "@/components/shared/StatusPill";

type IntakeChecklistProps = {
  sourceCheckLabels: Record<SourceCheckKey, string>;
  value: MatchIntakeState;
};

type ChecklistItem = {
  label: string;
  complete: boolean;
};

export function IntakeChecklist({ sourceCheckLabels, value }: IntakeChecklistProps) {
  const checklist: ChecklistItem[] = [
    { label: "Fixture added", complete: value.fixture.trim().length > 0 },
    { label: "Tournament added", complete: value.tournament.trim().length > 0 },
    { label: "Round added", complete: value.round.trim().length > 0 },
    { label: "Kickoff added", complete: value.kickoff.trim().length > 0 },
    { label: "Venue added", complete: value.venue.trim().length > 0 },
    { label: "Target geo added", complete: value.targetGeo.trim().length > 0 },
    { label: "Content angle added", complete: value.contentAngle.trim().length > 0 },
    {
      label: "Responsible note added",
      complete: value.responsibleNote.trim().length > 0,
    },
    ...Object.entries(sourceCheckLabels).map(([key, label]) => ({
      label,
      complete: value.sourceChecks[key as SourceCheckKey],
    })),
  ];

  const completeCount = checklist.filter((item) => item.complete).length;

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Intake Checklist</h2>
        <StatusPill tone={completeCount === checklist.length ? "green" : "amber"}>
          {completeCount}/{checklist.length}
        </StatusPill>
      </div>

      <div className="mt-5 space-y-2">
        {checklist.map((item, index) => (
          <div
            className="flex items-center justify-between gap-3 rounded-md border border-stone-200 bg-stone-50 px-3 py-2"
            key={`${item.label}-${index}`}
          >
            <span className="text-sm font-medium text-stone-700">{item.label}</span>
            <StatusPill tone={item.complete ? "green" : "stone"}>
              {item.complete ? "Done" : "Open"}
            </StatusPill>
          </div>
        ))}
      </div>
    </section>
  );
}
