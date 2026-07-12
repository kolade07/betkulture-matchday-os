import { getMediaAssetById } from "@/lib/db/assets";
import { apiError, ok } from "@/lib/server/http";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    const { id } = await context.params;
    const asset = await getMediaAssetById(request, decodeURIComponent(id));

    return ok({
      assetId: asset.id,
      filename: `${asset.id}.txt`,
      message: "Export packaging is queued for a future file service. Content is available in the asset payload.",
    });
  } catch (error) {
    return apiError(error);
  }
}
