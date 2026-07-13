import "server-only";

import type { SourceCandidate } from "@/lib/masterWorkflow";
import { robotsPolicyService } from "@/lib/services/robotsPolicyService";

export type PageFetchResult = {
  candidate: SourceCandidate;
  contentType: string;
  fetchedAt: string;
  html: string;
  ok: boolean;
  status: number;
  text: string;
};

function looksBlocked(html: string) {
  return /captcha|enable javascript|subscribe to continue|sign in to continue|login to continue|paywall/i.test(html);
}

export async function fetchAllowedSource(candidate: SourceCandidate): Promise<PageFetchResult> {
  const robotsStatus = candidate.robotsStatus === "unknown"
    ? await robotsPolicyService.checkRobotsPolicy(candidate.url)
    : candidate.robotsStatus;

  if (robotsStatus === "disallowed" || candidate.paywalled || candidate.requiresLogin || !candidate.allowedToFetch) {
    return {
      candidate: { ...candidate, robotsStatus, selectedForExtraction: false },
      contentType: "",
      fetchedAt: new Date().toISOString(),
      html: "",
      ok: false,
      status: 451,
      text: "Source was not fetched because compliance checks did not allow retrieval.",
    };
  }

  try {
    const response = await fetch(candidate.url, {
      headers: {
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8",
        "User-Agent": robotsPolicyService.userAgent,
      },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(8000),
    });
    const contentType = response.headers.get("content-type") ?? "";
    const html = await response.text();
    const blocked = looksBlocked(html);
    return {
      candidate: {
        ...candidate,
        allowedToFetch: response.ok && !blocked,
        paywalled: candidate.paywalled || /paywall|subscribe/i.test(html),
        requiresLogin: candidate.requiresLogin || /sign in|login/i.test(html),
        robotsStatus,
      },
      contentType,
      fetchedAt: new Date().toISOString(),
      html: blocked ? "" : html.slice(0, 250000),
      ok: response.ok && !blocked,
      status: response.status,
      text: response.ok && !blocked ? "Fetched allowed source for fact extraction." : "Source retrieval did not pass compliance checks.",
    };
  } catch (caught) {
    return {
      candidate: { ...candidate, robotsStatus, selectedForExtraction: false },
      contentType: "",
      fetchedAt: new Date().toISOString(),
      html: "",
      ok: false,
      status: 0,
      text: caught instanceof Error ? caught.message : "Source fetch failed.",
    };
  }
}

export const pageFetchService = {
  fetchAllowedSource,
};
