import { createMediaAsset, getMediaAssetById } from "@/lib/db/assets";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { apiError, created, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const asset = await getMediaAssetById(request, decodeURIComponent(id));
    const duplicate = await createMediaAsset(request, {
      ...asset,
      id: undefined,
      status: "draft",
      title: `${asset.title} copy`,
      workflowStep: "atomiser",
    });

    await createWorkflowEvent(request, {
      eventType: "asset_duplicated",
      matchId: asset.matchId,
      mediaAssetId: duplicate.id,
      metadata: { sourceAssetId: asset.id },
    });

    return created({
      asset: duplicate,
      sourceArticleRoute: `/editor?articleId=${encodeURIComponent(asset.sourceArticleId)}`,
    });
  } catch (error) {
    return apiError(error);
  }
}
