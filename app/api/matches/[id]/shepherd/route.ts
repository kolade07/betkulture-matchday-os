import { getArticleById } from "@/lib/db/articles";
import { getShepherdByMatchId, saveShepherdInterpretation } from "@/lib/db/shepherd";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { assertSafeForPublishing } from "@/lib/services/guardrailService";
import { apiError, created, ok, readJson, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const { id } = await context.params;
    const data = await getShepherdByMatchId(request, decodeURIComponent(id));

    return ok(data ?? null);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const matchId = decodeURIComponent(id);
    const payload = await readJson(request);

    assertSafeForPublishing(JSON.stringify(payload));
    const data = await saveShepherdInterpretation(request, matchId, payload);
    await createWorkflowEvent(request, {
      eventType: "shepherd_interpretation_saved",
      matchId,
      metadata: { shepherdId: data.id },
    });

    return created(data);
  } catch (error) {
    return apiError(error);
  }
}

void getArticleById;
