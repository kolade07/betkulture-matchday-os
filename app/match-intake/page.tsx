import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { MatchIntakeForm } from "@/components/intake/MatchIntakeForm";
import { TacticalPitchBackground } from "@/components/illustrations/ReferenceAccents";

type MatchIntakePageProps = {
  searchParams: Promise<{
    matchId?: string;
  }>;
};

export default async function MatchIntakePage({ searchParams }: MatchIntakePageProps) {
  const { matchId } = await searchParams;

  return (
    <AdminShell activePath="/match-intake">
      <div className="relative">
        <TacticalPitchBackground className="pointer-events-none absolute right-0 top-0 h-44 w-[34rem] opacity-70" />
        <PageHeader
          title="Match Intake"
          description="Enter factual match details to generate AI match record suggestions, then review and save."
        />
      </div>
      <MatchIntakeForm initialMatchId={matchId} />
    </AdminShell>
  );
}
