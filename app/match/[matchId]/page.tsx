import { redirect } from "next/navigation";

type MatchPageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function MatchPage({ params }: MatchPageProps) {
  const { matchId } = await params;

  redirect(`/public-hub/${encodeURIComponent(matchId)}`);
}
