"use client";

import { useState } from "react";
import { AssetComposer, outputFormats, type OutputFormat } from "@/components/atomiser/AssetComposer";
import { SourceArticlePanel } from "@/components/atomiser/SourceArticlePanel";
import type { Article, Channel } from "@/lib/types";

type AtomiserWorkspaceProps = {
  article: Article;
};

export function AtomiserWorkspace({ article }: AtomiserWorkspaceProps) {
  const [selection, setSelection] = useState<{
    channels: Channel[];
    formats: OutputFormat[];
    tone: string;
  }>({
    channels: ["X", "Instagram", "TikTok", "Facebook", "WhatsApp", "Blog"],
    formats: outputFormats,
    tone: "Measured local context",
  });

  return (
    <div className="grid gap-5 2xl:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="2xl:sticky 2xl:top-24 2xl:self-start">
        <SourceArticlePanel
          article={article}
          selectedChannels={selection.channels}
          selectedFormats={selection.formats}
          tone={selection.tone}
        />
      </div>
      <AssetComposer article={article} onSelectionsChange={setSelection} />
    </div>
  );
}
