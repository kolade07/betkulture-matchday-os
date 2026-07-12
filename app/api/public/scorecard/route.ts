import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

export async function GET(request: Request) {
  try {
    const scorecards = await listWorkflowItems("scorecard", request);

    return ok(scorecards.filter((scorecard) => scorecard.status === "published"));
  } catch (error) {
    return apiError(error);
  }
}
