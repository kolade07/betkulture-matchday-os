import {
  exportReportSummary,
  generateMatchReport,
  loadMatchRecords,
  type MatchReport,
} from "@/lib/masterWorkflow";

export const reportService = {
  exportSummary(matchId: string) {
    return exportReportSummary(matchId);
  },
  refreshReports(): MatchReport[] {
    return loadMatchRecords()
      .map((record) => generateMatchReport(record.matchId))
      .filter((report): report is MatchReport => Boolean(report));
  },
};
