"use client";

import { useCallback } from "react";
import type { MatchRecord, SocialAsset, SourceMap } from "@/lib/masterWorkflow";
import { qualityGateService } from "@/lib/services/qualityGateService";

function checkArticleConsistency(asset: SocialAsset, matchRecord?: MatchRecord) {
  if (!matchRecord) return { issues: ["Match record is missing."], status: "warning" as const };
  const body = asset.body.toLowerCase();
  const teamA = matchRecord.userInput.teamA.toLowerCase();
  const teamB = matchRecord.userInput.teamB.toLowerCase();
  const passed = body.includes(teamA) || body.includes(teamB) || body.includes(matchRecord.aiEnrichment.fixture.toLowerCase());
  return {
    issues: passed ? [] : ["Asset does not clearly connect to the source match."],
    status: passed ? "pass" as const : "warning" as const,
  };
}

function checkToneMatch(asset: SocialAsset, tone: string) {
  const requested = tone.toLowerCase().split(/[,;]+/).map((item) => item.trim()).filter(Boolean);
  const body = asset.body.toLowerCase();
  const matched = requested.filter((item) => body.includes(item) || asset.toneProfile?.toLowerCase().includes(item));
  return {
    issues: requested.length && matched.length === 0 ? ["Asset tone does not reflect the requested tone profile."] : [],
    status: requested.length && matched.length === 0 ? "warning" as const : "pass" as const,
  };
}

function checkUniquenessBetweenVersions(assets: SocialAsset[]) {
  const bodies = assets.map((asset) => asset.body.replace(/\s+/g, " ").toLowerCase().trim());
  const duplicates = bodies.filter((body, index) => body && bodies.indexOf(body) !== index);
  return {
    issues: duplicates.length ? ["Two or more generated versions are too similar."] : [],
    status: duplicates.length ? "warning" as const : "pass" as const,
  };
}

export function useAtomiserQualityGate() {
  return {
    checkArticleConsistency: useCallback(checkArticleConsistency, []),
    checkFormatFit: useCallback((asset: SocialAsset) => qualityGateService.runPlatformFormatCheck(asset), []),
    checkNoDummyText: useCallback((text: string, matchRecord?: MatchRecord) => qualityGateService.checkNoDummyText(text, matchRecord), []),
    checkPlatformFit: useCallback((asset: SocialAsset) => qualityGateService.checkPlatformFit(asset), []),
    checkResponsibleLanguage: useCallback((text: string) => qualityGateService.checkResponsibleLanguage(text), []),
    checkSourceGrounding: useCallback((sourceMap: SourceMap) => qualityGateService.checkSourceGrounding(sourceMap), []),
    checkToneMatch: useCallback(checkToneMatch, []),
    checkUniquenessBetweenVersions: useCallback(checkUniquenessBetweenVersions, []),
  };
}
