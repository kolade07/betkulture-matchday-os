import { redirect } from "next/navigation";

type AssetsPageProps = {
  searchParams: Promise<{ matchId?: string }>;
};

export default async function AssetsPage({ searchParams }: AssetsPageProps) {
  const { matchId } = await searchParams;

  if (matchId) {
    redirect(`/publishing/${encodeURIComponent(matchId)}`);
  }

  redirect("/publishing");
}
