import type { LiveDataBundle } from "@/lib/masterWorkflow";

export function getMatchStatus(bundle: LiveDataBundle) {
  return bundle.liveData.matchStatus || "unverified";
}

export function isPostMatch(bundle: LiveDataBundle) {
  return /finished|full time|ft|after extra time|penalties/i.test(getMatchStatus(bundle)) || Boolean(bundle.liveData.finalScore);
}

export const matchStatusService = {
  getMatchStatus,
  isPostMatch,
};
