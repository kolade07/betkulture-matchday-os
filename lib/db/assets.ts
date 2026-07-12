import { nanoid } from "nanoid";
import { mediaAssetSchema, mediaAssetUpdateSchema } from "@/lib/schemas";
import {
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type { MediaAsset } from "@/lib/types";

export async function createMediaAsset(request: Request, input: unknown) {
  const parsed = mediaAssetSchema.parse(input);
  const now = new Date().toISOString();
  const asset: MediaAsset = {
    ...parsed,
    createdAt: now,
    id: parsed.id ?? `asset-${parsed.sourceArticleId}-${parsed.format.toLowerCase()}-${nanoid(6)}`,
    updatedAt: now,
    workflowStep: parsed.workflowStep as MediaAsset["workflowStep"],
  };

  return upsertWorkflowItem("assets", request, asset);
}

export async function createMediaAssetsBatch(request: Request, inputs: unknown[]) {
  const createdAssets: MediaAsset[] = [];

  for (const input of inputs) {
    createdAssets.push(await createMediaAsset(request, input));
  }

  return createdAssets;
}

export async function updateMediaAsset(request: Request, assetId: string, input: unknown) {
  return updateWorkflowItem(
    "assets",
    request,
    assetId,
    mediaAssetUpdateSchema.parse(input) as Partial<MediaAsset>,
  );
}

export async function getMediaAssetById(request: Request, assetId: string) {
  return getWorkflowItem("assets", request, assetId);
}

export async function getAssetsByArticleId(request: Request, articleId: string) {
  return listWorkflowItems("assets", request, { articleId });
}

export async function getAssetsByMatchId(request: Request, matchId: string) {
  return listWorkflowItems("assets", request, { matchId });
}

export async function listAssets(
  request: Request,
  filters: { articleId?: string; matchId?: string; status?: string } = {},
) {
  return listWorkflowItems("assets", request, filters);
}
