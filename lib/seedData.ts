import articlesJson from "@/data/articles.json";
import assetsJson from "@/data/assets.json";
import matchesJson from "@/data/matches.json";
import publishingJson from "@/data/publishing.json";
import scorecardJson from "@/data/scorecard.json";
import shepherdJson from "@/data/shepherd.json";
import type {
  Article,
  Match,
  MediaAsset,
  PublishingItem,
  ScorecardItem,
  ShepherdInterpretation,
} from "@/lib/types";

export const matches = matchesJson as Match[];
export const shepherdInterpretations = shepherdJson as ShepherdInterpretation[];
export const articles = articlesJson as Article[];
export const assets = assetsJson as MediaAsset[];
export const publishingItems = publishingJson as PublishingItem[];
export const scorecardItems = scorecardJson as ScorecardItem[];

export const seedData = {
  matches,
  shepherdInterpretations,
  articles,
  assets,
  publishingItems,
  scorecardItems,
};
