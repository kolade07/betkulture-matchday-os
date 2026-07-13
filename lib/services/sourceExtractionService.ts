import "server-only";

export function extractReadablePageContent(html: string) {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const title = withoutScripts.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const metaDescription = withoutScripts.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i)?.[1] ?? "";
  const headings = Array.from(withoutScripts.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi))
    .map((match) => cleanText(match[1]))
    .filter(Boolean)
    .slice(0, 12);
  const bodyText = cleanText(withoutScripts.replace(/<[^>]+>/g, " ")).slice(0, 12000);

  return {
    bodyText,
    headings,
    metaDescription: cleanText(metaDescription),
    title: cleanText(title),
  };
}

function cleanText(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export const sourceExtractionService = {
  extractReadablePageContent,
};
