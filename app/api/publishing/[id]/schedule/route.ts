import { getMediaAssetById, updateMediaAsset } from "@/lib/db/assets";
import { updateMatch } from "@/lib/db/matches";
import {
  getPublishingItemById,
  updatePublishingItem,
} from "@/lib/db/publishing";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { ApiError, apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const publishingItemId = decodeURIComponent(id);
    const payload = await readJson<{
      channel?: string;
      date?: string;
      owner?: string;
      time?: string;
    }>(request);
    const item = await getPublishingItemById(request, publishingItemId);
    const assetId = item.assetId ?? item.assetIds[0];

    if (!assetId) {
      throw new ApiError(400, "Publishing item needs an asset before scheduling.");
    }

    const asset = await getMediaAssetById(request, assetId);

    if (!["approved", "scheduled"].includes(asset.status)) {
      throw new ApiError(409, "Only approved assets can be scheduled.");
    }

    const publishAt = `${payload.date ?? item.publishAt.slice(0, 10)}T${payload.time ?? "12:00"}:00Z`;
    const publishingItem = await updatePublishingItem(request, publishingItemId, {
      channel: payload.channel ?? item.channel,
      owner: payload.owner ?? item.owner,
      publishAt,
      scheduledAt: publishAt,
      status: "scheduled",
      workflowStep: "publishing",
    });

    const updatedAsset = await updateMediaAsset(request, assetId, {
      owner: payload.owner ?? asset.owner,
      scheduledAt: publishAt,
      status: "scheduled",
      workflowStep: "publishing",
    });

    await updateMatch(request, asset.matchId, {
      status: "scheduled",
      workflowStep: "publishing",
    });
    await createWorkflowEvent(request, {
      eventType: "asset_scheduled",
      matchId: asset.matchId,
      mediaAssetId: assetId,
      metadata: { publishAt },
      toStatus: "scheduled",
    });

    return ok({
      asset: updatedAsset,
      publishingItem,
    });
  } catch (error) {
    return apiError(error);
  }
}
