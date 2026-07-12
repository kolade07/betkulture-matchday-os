import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

type ShepherdPageProps = {
  searchParams: Promise<{ matchId?: string }>;
};

export default async function ShepherdPage({ searchParams }: ShepherdPageProps) {
  const { matchId } = await searchParams;

  if (matchId) {
    redirect(`/shepherd-interpretation/${encodeURIComponent(matchId)}`);
  }

  return (
    <AdminShell activePath="/shepherd-interpretation">
      <PageHeader
        eyebrow="Admin"
        title="Shepherd Interpretation"
        description="Open a saved match record to parse and interpret Shepherd data."
      />
      <EmptyState
        description="Create a match through Match Intake first. Shepherd Interpretation is now matchId-driven."
        primaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
        secondaryAction={{ href: "/", label: "Go to Dashboard" }}
        title="No match selected"
      />
    </AdminShell>
  );
}
