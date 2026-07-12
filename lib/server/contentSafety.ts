import { scanContent } from "@/lib/guardrails";
import { ApiError } from "@/lib/server/http";
import type {
  Article,
  Match,
  MediaAsset,
  PublishingItem,
  ScorecardItem,
  ShepherdInterpretation,
} from "@/lib/types";

type SafetyTarget =
  | Article
  | Match
  | MediaAsset
  | PublishingItem
  | ScorecardItem
  | ShepherdInterpretation;

function getSafetyText(item: SafetyTarget) {
  if ("body" in item) {
    return [
      item.title,
      item.metaDescription,
      item.body,
      item.responsibleWording,
    ].join("\n");
  }

  if ("content" in item) {
    return [item.title, item.previewText, item.content, item.responsibleWording].join("\n");
  }

  if ("responsibleAngleSummary" in item) {
    return [
      item.plainLanguageRead,
      item.editorialTakeaways.join("\n"),
      item.responsibleAngleSummary,
    ].join("\n");
  }

  if ("headline" in item) {
    return [
      item.headline,
      item.summary,
      item.whatHeld?.join("\n"),
      item.whatFailed?.join("\n"),
      item.learningNote,
      item.responsibleWording,
    ].join("\n");
  }

  if ("publishAt" in item) {
    return item.responsibleWording;
  }

  return [
    item.homeTeam,
    item.awayTeam,
    item.contentAngle,
    item.keyNarrative,
    item.responsibleWording,
  ].join("\n");
}

export function assertSafeContent(item: SafetyTarget) {
  const scan = scanContent(getSafetyText(item));

  if (scan.blockedPhrases.length > 0 || scan.pressureCtas.length > 0) {
    throw new ApiError(
      422,
      `Unsafe content blocked: ${[...scan.blockedPhrases, ...scan.pressureCtas].join(", ")}`,
    );
  }

  if (scan.missingResponsibleSignals.length > 0) {
    throw new ApiError(
      422,
      `Responsible wording missing: ${scan.missingResponsibleSignals.join(", ")}`,
    );
  }

  return scan;
}
