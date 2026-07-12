import type { SourceFact } from "@/lib/masterWorkflow";

export function dedupeSourceFacts(facts: SourceFact[]) {
  const seen = new Set<string>();
  return facts.filter((fact) => {
    const key = `${fact.category}:${fact.team ?? ""}:${fact.player ?? ""}:${fact.fact.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const sourceDeduplicationService = {
  dedupeSourceFacts,
};
