import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

type AtomiserPageProps = {
  searchParams: Promise<{ matchId?: string }>;
};

export default async function AtomiserPage({ searchParams }: AtomiserPageProps) {
  const { matchId } = await searchParams;

  if (matchId) {
    redirect(`/social-atomiser/${encodeURIComponent(matchId)}`);
  }

  return (
    <AdminShell activePath="/social-atomiser">
      <PageHeader
        eyebrow="Admin"
        title="Social Atomiser"
        description="Open a saved article by matchId to generate assets."
      />
      <EmptyState
        description="Send a saved article to the Social Atomiser from Article Editor."
        primaryAction={{ href: "/", label: "Go to Dashboard" }}
        secondaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
        title="No article imported"
      />
    </AdminShell>
  );
}
