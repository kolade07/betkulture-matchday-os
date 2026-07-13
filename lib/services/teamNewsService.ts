import type { LiveDataBundle } from "@/lib/masterWorkflow";

export function summarizeTeamNews(bundle: LiveDataBundle) {
  const notes = [
    ...bundle.liveData.teamNews,
    ...bundle.liveData.injuries.map((item) => `Injury/fitness note: ${item}`),
    ...bundle.liveData.suspensions.map((item) => `Suspension note: ${item}`),
  ];

  if (notes.length) return notes;
  return ["Team-news claims are not yet source-confirmed; keep availability language cautious until a fresh source is attached."];
}

export function teamNewsMayAffectRead(bundle: LiveDataBundle) {
  return bundle.liveData.teamNews.length > 0 || bundle.liveData.injuries.length > 0 || bundle.liveData.suspensions.length > 0;
}

export const teamNewsService = {
  summarizeTeamNews,
  teamNewsMayAffectRead,
};
