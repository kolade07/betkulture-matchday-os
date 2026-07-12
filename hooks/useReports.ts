"use client";

import { useMemo, useState } from "react";
import { reportService } from "@/lib/services/reportService";

export function useReports() {
  const [reports, setReports] = useState(() => reportService.refreshReports());

  return useMemo(() => ({
    exportSummary: reportService.exportSummary,
    refreshReports() {
      const next = reportService.refreshReports();
      setReports(next);
      return next;
    },
    reports,
  }), [reports]);
}
