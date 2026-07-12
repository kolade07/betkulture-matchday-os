import { getMediaAssetById, updateMediaAsset } from "@/lib/db/assets";
import { createQaReview } from "@/lib/db/qa";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { scanMediaAsset } from "@/lib/services/guardrailService";
import { apiError, ok, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const assetId = decodeURIComponent(id);
    const asset = await getMediaAssetById(request, assetId);
    const scan = scanMediaAsset(asset);
    const updatedAsset = await updateMediaAsset(request, assetId, {
      status: "in_review",
      workflowStep: "qa_asset",
    });

    await createQaReview(request, {
      contentId: assetId,
      contentType: "asset",
      guardrailScan: scan,
      status: "open",
    });
    await createWorkflowEvent(request, {
      eventType: "asset_sent_to_qa",
      matchId: asset.matchId,
      mediaAssetId: assetId,
    });

    return ok({
      asset: updatedAsset,
      nextRoute: `/qa?contentType=asset&assetId=${encodeURIComponent(assetId)}`,
    });
  } catch (error) {
    return apiError(error);
  }
}
