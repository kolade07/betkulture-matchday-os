import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

export async function GET(request: Request) {
  try {
    const matches = await listWorkflowItems("matches", request);

    return ok(
      matches.filter((match) =>
        ["scheduled", "published", "reviewed"].includes(match.status),
      ),
    );
  } catch (error) {
    return apiError(error);
  }
}
