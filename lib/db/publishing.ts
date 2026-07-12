import { nanoid } from "nanoid";
import { publishingItemSchema, publishingUpdateSchema } from "@/lib/schemas";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { PublishingItem } from "@/lib/types";

export async function createPublishingItem(request: Request, input: unknown) {
  const parsed = publishingItemSchema.parse(input);
  const item: PublishingItem = {
    ...parsed,
    id: parsed.id ?? `publish-${parsed.matchId}-${parsed.channel.toLowerCase()}-${nanoid(6)}`,
    status: parsed.status,
    workflowStep: parsed.workflowStep as PublishingItem["workflowStep"],
  };

  return upsertWorkflowItem("publishing", request, item);
}

export async function updatePublishingItem(
  request: Request,
  publishingItemId: string,
  input: unknown,
) {
  return updateWorkflowItem(
    "publishing",
    request,
    publishingItemId,
    publishingUpdateSchema.parse(input) as Partial<PublishingItem>,
  );
}

export async function getPublishingItemById(request: Request, publishingItemId: string) {
  return getWorkflowItem("publishing", request, publishingItemId);
}

export async function getPublishingItemsByDate(request: Request, date: string) {
  return listWorkflowItems("publishing", request, { date });
}

export async function listPublishingItems(request: Request, filters: { status?: string } = {}) {
  return listWorkflowItems("publishing", request, filters);
}
