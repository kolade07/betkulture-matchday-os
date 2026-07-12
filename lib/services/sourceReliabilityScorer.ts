import type { SourceFact } from "@/lib/masterWorkflow";

export function scoreSourceReliability(sourceUrl: string, sourceName = ""): SourceFact["sourceTier"] {
  const value = `${sourceUrl} ${sourceName}`.toLowerCase();
  if (/fifa|uefa|cafonline|concacaf|official|\.com\/(en\/)?team|federation/.test(value)) return 1;
  if (/espn|bbc|sky|reuters|apnews|theathletic|guardian|flashscore|sofascore|fotmob/.test(value)) return 2;
  if (/tactical|preview|analysis|sports|football|goal|transfermarkt/.test(value)) return 3;
  return 4;
}

export function confidenceFromTier(sourceTier: SourceFact["sourceTier"]): SourceFact["confidence"] {
  if (sourceTier === 1) return "high";
  if (sourceTier === 2) return "medium";
  return "low";
}

export const sourceReliabilityScorer = {
  confidenceFromTier,
  scoreSourceReliability,
};
