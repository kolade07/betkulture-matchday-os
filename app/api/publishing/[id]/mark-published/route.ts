import { getMediaAssetById, updateMediaAsset } from "@/lib/db/assets";
import { updateMatch } from "@/lib/db/matches";
import {
  getPublishingItemById,
  updatePublishingItem,
} from "@/lib/db/publishing";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { ApiError, apiError, ok, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const publishingItemId = decodeURIComponent(id);
    const item = await getPublishingItemById(request, publishingItemId);
    const assetId = item.assetId ?? item.assetIds[0];

    if (!assetId) {
      throw new ApiError(400, "Publishing item needs an asset before publishing.");
    }

    const asset = await getMediaAssetById(request, assetId);
    const publishingItem = await updatePublishingItem(request, publishingItemId, {
      status: "published",
      workflowStep: "publishing",
    });
    const updatedAsset = await updateMediaAsset(request, assetId, {
      status: "published",
      workflowStep: "publishing",
    });

    await updateMatch(request, asset.matchId, {
      status: "published",
      workflowStep: "match_detail",
    });
    await createWorkflowEvent(request, {
      eventType: "asset_published",
      matchId: asset.matchId,
      mediaAssetId: assetId,
      toStatus: "published",
    });

    return ok({
      asset: updatedAsset,
      publishingItem,
    });
  } catch (error) {
    return apiError(error);
  }
}
