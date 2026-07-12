"use client";

import { useMemo } from "react";
import { visibleWorkflowNavItems, workflowSteps } from "@/lib/workflowNavigation";

export function useSidebarNavigation() {
  return useMemo(() => ({
    allWorkflowSteps: workflowSteps,
    visibleNavItems: visibleWorkflowNavItems,
  }), []);
}
