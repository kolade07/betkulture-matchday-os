import type { ContextLeakageCheckResult } from "@/lib/masterWorkflow";

const leakedPhrases = [
  "Short Introduction Direction",
  "Pre-Match Summary Direction",
  "Writing instruction",
  "Use this section",
  "Expected QA result",
  "Regeneration Instruction",
  "Output Schema",
  "Visible: ##",
  "## Short Introduction",
  "## Shepherd Match Angles",
  "Source check needed before publishing",
  "What To Avoid",
  "Good example",
  "Bad example",
  "Context files are constraints",
  "This section should",
  "The writer should",
];

const preciseLeakagePatterns = [
  { label: "Visible: ##", pattern: /Visible:\s*##/i },
  { label: "## Short Introduction", pattern: /(^|\n)## Short Introduction(\n|$)/i },
  { label: "## Shepherd Match Angles", pattern: /(^|\n)## Shepherd Match Angles(\n|$)/i },
];

export function detectContextLeakage(text: string): ContextLeakageCheckResult {
  const lower = text.toLowerCase();
  const fuzzyMatches = leakedPhrases
    .filter((phrase) => !phrase.startsWith("##") && phrase !== "Visible: ##")
    .filter((phrase) => lower.includes(phrase.toLowerCase()));
  const preciseMatches = preciseLeakagePatterns
    .filter(({ pattern }) => pattern.test(text))
    .map(({ label }) => label);
  const matches = [...fuzzyMatches, ...preciseMatches];
  const status = matches.some((phrase) => /output schema|visible: ##|context files are constraints|regeneration instruction/i.test(phrase))
    ? "block"
    : matches.length
      ? "revise"
      : "pass";

  return {
    leakedPhrases: matches,
    reason: matches.length ? `Output includes workflow/template language: ${matches.join(", ")}` : "No context leakage detected.",
    status,
  };
}

export const checkContextLeakage = detectContextLeakage;

export function runContextLeakageGate(output: { body?: string; text?: string } | string) {
  const text = typeof output === "string" ? output : output.body ?? output.text ?? "";
  const result = detectContextLeakage(text);
  if (result.status === "block" || result.status === "revise") {
    throw new Error(result.reason);
  }
  return result;
}

export const contextLeakageChecker = {
  checkContextLeakage,
  detectContextLeakage,
  runContextLeakageGate,
};
