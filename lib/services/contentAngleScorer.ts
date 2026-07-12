import type { ContentAngleCandidate, OutputFingerprint } from "@/lib/masterWorkflow";

function similarity(a: string, b: string) {
  const left = new Set(a.toLowerCase().split(/\W+/).filter(Boolean));
  const right = new Set(b.toLowerCase().split(/\W+/).filter(Boolean));
  if (!left.size || !right.size) return 0;
  const overlap = [...left].filter((word) => right.has(word)).length;
  return overlap / Math.max(left.size, right.size);
}

export function scoreContentAngle(candidate: ContentAngleCandidate, recentFingerprints: OutputFingerprint[] = []) {
  const recentAnglePenalty = recentFingerprints.filter((fingerprint) => similarity(candidate.title, fingerprint.primaryAngle) > 0.65).length * 14;
  return Math.max(0, Math.min(100, candidate.confidence + candidate.uniquenessScore - recentAnglePenalty));
}

export const contentAngleScorer = {
  scoreContentAngle,
};
