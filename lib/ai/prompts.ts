import type { ContextDocument } from "@/lib/services/contextRetrievalService";

export function buildGroundedPrompt({
  context,
  instruction,
  sourceSummary,
}: {
  context: ContextDocument[];
  instruction: string;
  sourceSummary: string;
}) {
  return [
    instruction,
    "",
    "Use only the provided source objects and context. Do not invent fixtures, odds, injuries, or outcomes.",
    "",
    "Source objects:",
    sourceSummary,
    "",
    "Retrieved context:",
    context.map((document) => `- ${document.path}: ${document.content}`).join("\n"),
  ].join("\n");
}
