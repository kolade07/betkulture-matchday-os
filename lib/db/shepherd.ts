import { nanoid } from "nanoid";
import { shepherdCreateSchema } from "@/lib/schemas";
import {
  listWorkflowItems,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { ShepherdInterpretation } from "@/lib/types";

export async function getShepherdByMatchId(request: Request, matchId: string) {
  const items = await listWorkflowItems("shepherd", request, { matchId });

  return items[0];
}

export async function saveShepherdInterpretation(
  request: Request,
  matchId: string,
  input: unknown,
) {
  const parsed = shepherdCreateSchema.parse({ ...(input as object), matchId });
  const interpretation: ShepherdInterpretation = {
    createdAt: new Date().toISOString(),
    editorialTakeaways: parsed.editorialTakeaways,
    id: parsed.id ?? `shepherd-${matchId}-${nanoid(6)}`,
    matchId,
    outcomes: parsed.outcomes.map((outcome) => ({
      ...outcome,
      id: outcome.id ?? `outcome-${nanoid(6)}`,
    })),
    plainLanguageRead: parsed.plainLanguageRead,
    responsibleAngleSummary: parsed.responsibleAngleSummary,
  };

  return upsertWorkflowItem("shepherd", request, interpretation);
}
