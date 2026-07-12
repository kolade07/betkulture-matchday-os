"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  generateFacebookPost,
  generateGraphicBrief,
  generateIGCarousel,
  generateTikTokScript,
  generateWhatsAppTeaser,
  generateXThread,
} from "@/lib/atomise";
import { useLocalData } from "@/hooks/useLocalData";
import type { Article, AssetFormat, Channel, MediaAsset } from "@/lib/types";
import { scanContent } from "@/lib/guardrails";
import { LivePreview } from "@/components/atomiser/LivePreview";
import { OutputSummary } from "@/components/atomiser/OutputSummary";
import { StatusPill } from "@/components/shared/StatusPill";

export type OutputFormat =
  | "X Thread"
  | "IG Carousel"
  | "TikTok Script"
  | "Facebook Post"
  | "WhatsApp Teaser"
  | "Graphic Brief";

const outputFormats: OutputFormat[] = [
  "X Thread",
  "IG Carousel",
  "TikTok Script",
  "Facebook Post",
  "WhatsApp Teaser",
  "Graphic Brief",
];

const channelOptions: Channel[] = ["X", "Instagram", "TikTok", "Facebook", "WhatsApp", "Blog"];
const toneOptions = ["Measured local context", "Public explainer", "Community brief"];

const controls = ["Rewrite", "Shorten", "Localise", "Add CTA"];

const formatToAsset: Record<OutputFormat, { channel: Channel; format: AssetFormat }> = {
  "Facebook Post": { channel: "Facebook", format: "Caption" },
  "Graphic Brief": { channel: "Blog", format: "GraphicBrief" },
  "IG Carousel": { channel: "Instagram", format: "Carousel" },
  "TikTok Script": { channel: "TikTok", format: "VideoScript" },
  "WhatsApp Teaser": { channel: "WhatsApp", format: "CommunityTeaser" },
  "X Thread": { channel: "X", format: "Thread" },
};

function buildOutputs(article: Article): Record<OutputFormat, string> {
  return {
    "Facebook Post": generateFacebookPost(article),
    "Graphic Brief": generateGraphicBrief(article),
    "IG Carousel": generateIGCarousel(article),
    "TikTok Script": generateTikTokScript(article),
    "WhatsApp Teaser": generateWhatsAppTeaser(article),
    "X Thread": generateXThread(article),
  };
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return slug.length > 0 ? slug : "asset";
}

type AssetComposerProps = {
  article: Article;
  onSelectionsChange?: (selection: {
    channels: Channel[];
    formats: OutputFormat[];
    tone: string;
  }) => void;
};

export function AssetComposer({ article, onSelectionsChange }: AssetComposerProps) {
  const router = useRouter();
  const { upsert: upsertAsset } = useLocalData("assets");
  const [activeFormat, setActiveFormat] = useState<OutputFormat>("X Thread");
  const [selectedFormats, setSelectedFormats] = useState<OutputFormat[]>(outputFormats);
  const [selectedChannels, setSelectedChannels] = useState<Channel[]>([
    "X",
    "Instagram",
    "TikTok",
    "Facebook",
    "WhatsApp",
    "Blog",
  ]);
  const [tone, setTone] = useState(toneOptions[0]);
  const [previewAllOpen, setPreviewAllOpen] = useState(false);
  const [outputs, setOutputs] = useState<Record<OutputFormat, string>>(() =>
    buildOutputs(article),
  );

  const activeOutput = outputs[activeFormat];
  const scan = useMemo(() => scanContent(activeOutput), [activeOutput]);

  useEffect(() => {
    onSelectionsChange?.({
      channels: selectedChannels,
      formats: selectedFormats,
      tone,
    });
  }, [onSelectionsChange, selectedChannels, selectedFormats, tone]);

  function updateOutput(value: string) {
    setOutputs((current) => ({
      ...current,
      [activeFormat]: value,
    }));
  }

  function toggleFormat(format: OutputFormat) {
    setSelectedFormats((current) =>
      current.includes(format)
        ? current.filter((item) => item !== format)
        : [...current, format],
    );
  }

  function toggleChannel(channel: Channel) {
    setSelectedChannels((current) =>
      current.includes(channel)
        ? current.filter((item) => item !== channel)
        : [...current, channel],
    );
  }

  function createAssets(status: MediaAsset["status"]) {
    const now = new Date().toISOString();

    return selectedFormats
      .filter((format) => selectedChannels.includes(formatToAsset[format].channel))
      .map((format) => {
        const mapped = formatToAsset[format];

        return {
          channel: mapped.channel,
          content: outputs[format],
          createdAt: now,
          format: mapped.format,
          id: `asset-${slugify(article.id)}-${slugify(format)}`,
          matchId: article.matchId,
          owner: "Social desk",
          previewText: outputs[format].split("\n").find(Boolean),
          responsibleWording: article.responsibleWording,
          sourceArticleId: article.id,
          status,
          title: `${article.title} · ${format}`,
          updatedAt: now,
          workflowStep: status === "in_review" ? "qa_asset" : "publishing",
        } satisfies MediaAsset;
      });
  }

  function sendToQa() {
    const assets = createAssets("in_review");
    assets.forEach((asset) => upsertAsset(asset));
    const firstAsset = assets[0];

    if (firstAsset) {
      router.push(`/qa-review?contentType=asset&assetId=${encodeURIComponent(firstAsset.id)}`);
    }
  }

  function generateAssetPack() {
    const assets = createAssets("in_review");
    assets.forEach((asset) => upsertAsset(asset));
    router.push(`/publishing/${encodeURIComponent(article.matchId)}`);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-stone-950">Asset Composer</h2>
              <p className="mt-1 text-sm text-stone-600">
                Turn one approved BTG or ATG article into platform-ready assets.
              </p>
            </div>
            <StatusPill tone="amber">{activeFormat}</StatusPill>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" aria-label="Output format toggles">
            {outputFormats.map((format) => (
              <button
                className={[
                  "h-9 rounded-md border px-3 text-sm font-semibold transition",
                  activeFormat === format
                    ? "border-orange-400 bg-orange-400 text-white shadow-[0_0_16px_rgba(255,179,71,0.38)]"
                    : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100",
                ].join(" ")}
                key={format}
                onClick={() => setActiveFormat(format)}
                type="button"
              >
                {format}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="text-sm font-semibold text-stone-700">Selected formats</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {outputFormats.map((format) => (
                <button
                  className={[
                    "h-9 rounded-md border px-3 text-sm font-semibold transition",
                    selectedFormats.includes(format)
                      ? "border-orange-400 bg-orange-50 text-orange-800"
                      : "border-stone-200 bg-stone-50 text-stone-600",
                  ].join(" ")}
                  key={format}
                  onClick={() => toggleFormat(format)}
                  type="button"
                >
                  {format}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-stone-700">Selected channels</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {channelOptions.map((channel) => (
                <button
                  className={[
                    "h-9 rounded-md border px-3 text-sm font-semibold transition",
                    selectedChannels.includes(channel)
                      ? "border-orange-400 bg-orange-50 text-orange-800"
                      : "border-stone-200 bg-stone-50 text-stone-600",
                  ].join(" ")}
                  key={channel}
                  onClick={() => toggleChannel(channel)}
                  type="button"
                >
                  {channel}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-stone-700">Tone</span>
            <select
              className="mt-2 h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => setTone(event.target.value)}
              value={tone}
            >
              {toneOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            {controls.map((control) => (
              <button
                className="h-9 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                key={control}
                type="button"
              >
                {control}
              </button>
            ))}
            <button
              className="h-9 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              onClick={() => setPreviewAllOpen((current) => !current)}
              type="button"
            >
              Preview All
            </button>
            <button
              className="h-9 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              onClick={sendToQa}
              type="button"
            >
              Send to QA
            </button>
            <button
              className="bk-btn bk-btn-sm text-sm"
              onClick={generateAssetPack}
              type="button"
            >
              Generate Asset Pack
            </button>
          </div>

          {previewAllOpen ? (
            <section className="rounded-md border border-stone-200 bg-stone-50 p-4">
              <h3 className="text-sm font-semibold text-stone-950">All generated formats</h3>
              <div className="mt-4 space-y-4">
                {selectedFormats.map((format) => (
                  <article className="rounded-md border border-stone-200 bg-white p-4" key={format}>
                    <p className="text-sm font-semibold text-stone-950">{format}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                      {outputs[format]}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <label className="block">
            <span className="text-sm font-semibold text-stone-700">
              {activeFormat} output
            </span>
            <textarea
              className="mt-2 min-h-[24rem] w-full rounded-md border border-stone-300 bg-white px-3 py-3 text-sm leading-7 text-stone-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              onChange={(event) => updateOutput(event.target.value)}
              value={activeOutput}
            />
          </label>
        </div>
      </section>

      <div className="space-y-5 xl:sticky xl:top-24 xl:self-start">
        <LivePreview format={activeFormat} output={activeOutput} />
        <OutputSummary activeFormat={activeFormat} outputs={outputs} scan={scan} />
      </div>
    </div>
  );
}

export { outputFormats };
