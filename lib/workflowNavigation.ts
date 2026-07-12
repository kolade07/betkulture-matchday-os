"use client";

import type { AppIconName } from "@/components/icons/AppIcon";

export type WorkflowRouteStep =
  | "matchRecord"
  | "shepherd"
  | "article"
  | "atomiser"
  | "qa"
  | "publishing"
  | "report";

export type WorkflowStepConfig = {
  hiddenWorkflowStep?: boolean;
  href: string;
  icon: AppIconName;
  id: string;
  label: string;
  route: string;
  visibleInSidebar: boolean;
};

export const workflowSteps: WorkflowStepConfig[] = [
  {
    href: "/dashboard",
    icon: "dashboard",
    id: "dashboard",
    label: "Dashboard",
    route: "/dashboard",
    visibleInSidebar: true,
  },
  {
    href: "/match-intake",
    icon: "intake",
    id: "match-intake",
    label: "Match Intake",
    route: "/match-intake",
    visibleInSidebar: true,
  },
  {
    hiddenWorkflowStep: true,
    href: "/shepherd-interpretation",
    icon: "shepherd",
    id: "shepherd-interpretation",
    label: "Shepherd Interpretation",
    route: "/shepherd-interpretation/:matchId",
    visibleInSidebar: false,
  },
  {
    href: "/article-editor",
    icon: "edit",
    id: "article-editor",
    label: "Article Editor",
    route: "/article-editor/:matchId",
    visibleInSidebar: true,
  },
  {
    href: "/social-atomiser",
    icon: "social",
    id: "social-atomiser",
    label: "Social Atomiser",
    route: "/social-atomiser/:matchId",
    visibleInSidebar: true,
  },
  {
    href: "/qa-review",
    icon: "qa",
    id: "qa-review",
    label: "QA Review",
    route: "/qa-review/:matchId",
    visibleInSidebar: true,
  },
  {
    href: "/publishing",
    icon: "publishing",
    id: "publishing",
    label: "Publishing",
    route: "/publishing/:matchId",
    visibleInSidebar: true,
  },
  {
    href: "/reports",
    icon: "reports",
    id: "reports",
    label: "Reports",
    route: "/reports/:matchId",
    visibleInSidebar: true,
  },
];

export const visibleWorkflowNavItems = workflowSteps.filter((step) => step.visibleInSidebar);

export function getWorkflowRoute(matchId: string, step: WorkflowRouteStep) {
  const encoded = encodeURIComponent(matchId);

  switch (step) {
    case "matchRecord":
      return `/match-record/${encoded}`;
    case "shepherd":
      return `/shepherd-interpretation/${encoded}`;
    case "article":
      return `/article-editor/${encoded}`;
    case "atomiser":
      return `/social-atomiser/${encoded}`;
    case "qa":
      return `/qa-review/${encoded}`;
    case "publishing":
      return `/publishing/${encoded}`;
    case "report":
      return `/reports/${encoded}`;
  }
}
