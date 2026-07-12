import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function ShepherdInterpretationIndexPage() {
  return (
    <AdminShell activePath="/shepherd-interpretation">
      <PageHeader
        eyebrow="Admin"
        title="Shepherd Interpretation"
        description="Open a saved match record to parse and interpret Shepherd data."
      />
      <EmptyState
        description="Create a match through Match Intake first. Shepherd Interpretation is matchId-driven."
        primaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
        secondaryAction={{ href: "/", label: "Go to Dashboard" }}
        title="No match selected"
      />
    </AdminShell>
  );
}
