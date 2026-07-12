import type { WorkflowStepId } from "@/lib/types";
export { getWorkflowRoute, workflowSteps, visibleWorkflowNavItems } from "@/lib/workflowNavigation";

export const appRoutes = {
  assets: "/publishing",
  atomiser: "/social-atomiser",
  dashboard: "/dashboard",
  editor: "/article-editor",
  matchDetail: "/match",
  matchIntake: "/match-intake",
  publicHub: "/public-hub",
  publishing: "/publishing",
  qa: "/qa-review",
  matchRecord: "/match-record",
  report: "/reports",
  scorecard: "/scorecard",
  shepherd: "/shepherd-interpretation",
} as const;

export function withMatchParam(route: string, matchId?: string) {
  if (!matchId) {
    return route;
  }

  const separator = route.includes("?") ? "&" : "?";

  return `${route}${separator}matchId=${encodeURIComponent(matchId)}`;
}

export function getRouteForWorkflowStep(step: WorkflowStepId, matchId?: string) {
  switch (step) {
    case "dashboard":
      return appRoutes.dashboard;
    case "match_intake":
      return withMatchParam(appRoutes.matchIntake, matchId);
    case "shepherd":
      return withMatchParam(appRoutes.shepherd, matchId);
    case "editor":
      return withMatchParam(appRoutes.editor, matchId);
    case "qa_article":
      return withMatchParam(`${appRoutes.qa}?scope=article`, matchId);
    case "atomiser":
      return withMatchParam(appRoutes.atomiser, matchId);
    case "qa_asset":
      return withMatchParam(`${appRoutes.qa}?scope=asset`, matchId);
    case "publishing":
      return withMatchParam(appRoutes.publishing, matchId);
    case "public_hub":
      return appRoutes.publicHub;
    case "match_detail":
      return `${appRoutes.matchDetail}/${encodeURIComponent(matchId ?? "featured-match")}`;
    case "scorecard":
      return withMatchParam(appRoutes.scorecard, matchId);
  }
}
