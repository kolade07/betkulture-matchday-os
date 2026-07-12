import { getArticleById } from "@/lib/db/articles";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { generateAssetPack } from "@/lib/services/atomiserService";
import { apiError, created, readJson, requireWriteAccess } from "@/lib/server/http";
import type { AssetFormat } from "@/lib/types";

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const payload = await readJson<{
      articleId: string;
      selectedFormats?: AssetFormat[];
    }>(request);
    const article = await getArticleById(request, payload.articleId);
    const assets = await generateAssetPack(request, article, payload.selectedFormats);

    await createWorkflowEvent(request, {
      articleId: article.id,
      eventType: "asset_pack_generated",
      matchId: article.matchId,
      metadata: { assetIds: assets.map((asset) => asset.id) },
    });

    return created({
      assets,
      firstQaRoute: assets[0]
        ? `/qa?contentType=asset&assetId=${encodeURIComponent(assets[0].id)}`
        : "/qa",
      nextRoute: `/assets?matchId=${encodeURIComponent(article.matchId)}`,
    });
  } catch (error) {
    return apiError(error);
  }
}
