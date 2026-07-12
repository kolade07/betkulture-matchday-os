import {
  generateCaptionPack,
  generateFacebookPost,
  generateGraphicBrief,
  generateIGCarousel,
  generateTikTokScript,
  generateWhatsAppTeaser,
  generateXThread,
} from "@/lib/atomise/templates";
import { createMediaAssetsBatch } from "@/lib/db/assets";
import { createQaReview } from "@/lib/db/qa";
import { assertSafeForPublishing } from "@/lib/services/guardrailService";
import type { Article, AssetFormat, Channel, MediaAsset } from "@/lib/types";

type GeneratedAssetOutput = {
  channel: Channel;
  content: string;
  format: AssetFormat;
  title: string;
};

export function generateOutputsForArticle(article: Article): GeneratedAssetOutput[] {
  return [
    {
      channel: "X",
      content: generateXThread(article),
      format: "Thread",
      title: `${article.title} X thread`,
    },
    {
      channel: "Instagram",
      content: generateIGCarousel(article),
      format: "Carousel",
      title: `${article.title} IG carousel`,
    },
    {
      channel: "TikTok",
      content: generateTikTokScript(article),
      format: "VideoScript",
      title: `${article.title} TikTok script`,
    },
    {
      channel: "Facebook",
      content: generateFacebookPost(article),
      format: "Caption",
      title: `${article.title} Facebook post`,
    },
    {
      channel: "WhatsApp",
      content: generateWhatsAppTeaser(article),
      format: "CommunityTeaser",
      title: `${article.title} WhatsApp teaser`,
    },
    {
      channel: "Instagram",
      content: generateCaptionPack(article),
      format: "Caption",
      title: `${article.title} caption pack`,
    },
    {
      channel: "Blog",
      content: generateGraphicBrief(article),
      format: "GraphicBrief",
      title: `${article.title} graphic brief`,
    },
  ];
}

export async function generateAssetPack(
  request: Request,
  article: Article,
  selectedFormats?: AssetFormat[],
) {
  if (article.status !== "approved") {
    throw new Error("Only approved articles can be atomised.");
  }

  const outputs = generateOutputsForArticle(article).filter(
    (output) => !selectedFormats || selectedFormats.includes(output.format),
  );

  const assets = outputs.map((output) => {
    const asset: Omit<MediaAsset, "createdAt" | "id" | "updatedAt"> = {
      channel: output.channel,
      content: output.content,
      format: output.format,
      matchId: article.matchId,
      previewText: output.content.slice(0, 180),
      responsibleWording: article.responsibleWording,
      sourceArticleId: article.id,
      status: "in_review",
      title: output.title,
      workflowStep: "qa_asset",
    };

    assertSafeForPublishing(
      `${asset.title}\n${asset.previewText}\n${asset.content}\n${asset.responsibleWording}`,
    );

    return asset;
  });

  const createdAssets = await createMediaAssetsBatch(request, assets);

  for (const asset of createdAssets) {
    await createQaReview(request, {
      contentId: asset.id,
      contentType: "asset",
      guardrailScan: {},
      status: "open",
    });
  }

  return createdAssets;
}
