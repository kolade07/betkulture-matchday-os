import {
  approveAssetForPublishing,
  loadMatchRecords,
  runQAReview,
  updateSocialAsset,
  type AssetComment,
} from "@/lib/masterWorkflow";

export const qaReviewService = {
  approveAsset: approveAssetForPublishing,
  removeAssetFromReview(assetId: string) {
    return updateSocialAsset(assetId, { qaStatus: "removed_from_review" });
  },
  runQAReview,
  saveComment(assetId: string, comment: AssetComment) {
    const record = loadMatchRecords().find((item) => item.socialAssets?.some((asset) => asset.assetId === assetId));
    const asset = record?.socialAssets?.find((item) => item.assetId === assetId);
    return updateSocialAsset(assetId, {
      comments: [...(asset?.comments ?? []), comment],
    });
  },
  saveEdit(assetId: string, body: string) {
    return updateSocialAsset(assetId, { body });
  },
};
