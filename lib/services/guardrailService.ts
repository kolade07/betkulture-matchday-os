import { scanContent, type ScanResult } from "@/lib/guardrails";
import type { Article, GuardrailCheck, MediaAsset } from "@/lib/types";

export function scanArticle(article: Article) {
  return scanContent(
    [
      article.title,
      article.metaDescription,
      article.body,
      article.responsibleWording,
    ].join("\n"),
  );
}

export function scanMediaAsset(asset: MediaAsset) {
  return scanContent(
    [asset.title, asset.previewText, asset.content, asset.responsibleWording].join(
      "\n",
    ),
  );
}

export function buildGuardrailChecklist(scanResult: ScanResult): GuardrailCheck[] {
  return scanResult.checks.map((check) => ({
    id: check.id,
    label: check.label,
    note: check.message,
    status: check.status,
  }));
}

export function assertSafeForPublishing(content: string | Article | MediaAsset) {
  const scan =
    typeof content === "string"
      ? scanContent(content)
      : "body" in content
        ? scanArticle(content)
        : scanMediaAsset(content);

  if (scan.status === "fail") {
    throw new Error(
      `Unsafe publishing content: ${[
        ...scan.blockedPhrases,
        ...scan.pressureCtas,
      ].join(", ")}`,
    );
  }

  return scan;
}

export { scanContent };
