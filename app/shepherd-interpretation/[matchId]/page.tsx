import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShepherdInterpretationWorkflow } from "@/components/workflow/MasterWorkflowPages";
import { PitchLineAccent } from "@/components/illustrations/ReferenceAccents";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function ShepherdInterpretationMatchPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/shepherd-interpretation">
      <div className="relative">
        <PitchLineAccent className="pointer-events-none absolute right-0 top-0 h-36 w-[28rem]" />
        <PageHeader
          eyebrow="Admin"
          title="Shepherd Interpretation"
          description="Parse, interpret, export, and turn Shepherd data into article-ready football intelligence."
        />
      </div>
      <ShepherdInterpretationWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
