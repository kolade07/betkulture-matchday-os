import {
  deleteSocialAsset,
  getAssetsByMatchId,
  saveSocialAsset,
  updateSocialAsset,
  type SocialAsset,
} from "@/lib/masterWorkflow";

export const socialAssetService = {
  deleteSocialAsset,
  getAssetsByMatchId,
  saveSocialAsset(matchId: string, asset: SocialAsset) {
    if (asset.matchId !== matchId) {
      return undefined;
    }
    return saveSocialAsset(matchId, asset);
  },
  updateSocialAsset,
};
