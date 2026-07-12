import type { MatchRecord } from "@/lib/masterWorkflow";

export function mapShepherdAngle(matchRecord: MatchRecord) {
  const summary = matchRecord.shepherdData?.matchSummary;
  const row = matchRecord.shepherdData?.organisedTableRows?.[0];
  return {
    marketView: summary?.highestMarketView ?? row?.marketView ?? "Market view needs review",
    marketVsModelGap: summary?.mainValueGap ?? row?.valueGap ?? "Value gap needs review",
    plainEnglishRead: summary?.editorialLead ?? matchRecord.shepherdData?.summary.editorialTakeaways[0] ?? "Shepherd read needs interpretation before article generation.",
    riskWarning: matchRecord.shepherdData?.summary.publicMarketWarning ?? "Check against team news before strengthening the read.",
    shepherdView: summary?.strongestSignal ?? matchRecord.shepherdData?.summary.strongestSignal ?? "Shepherd signal needs review",
    strongestSignal: summary?.strongestSignal ?? matchRecord.shepherdData?.summary.strongestSignal ?? "Review Shepherd signal",
    uncertaintyNote: "This is a signal-led read, not a certainty claim; team news can still change the interpretation.",
    valueGapSummary: summary?.mainValueGap ?? "Review value gap",
  };
}

export const shepherdAngleMapper = {
  mapShepherdAngle,
};
