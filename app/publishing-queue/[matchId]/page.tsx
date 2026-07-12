import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function PublishingQueueMatchPage({ params }: PageProps) {
  const { matchId } = await params;
  redirect(`/publishing/${encodeURIComponent(matchId)}`);
}
