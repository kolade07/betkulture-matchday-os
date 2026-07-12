import type { QualityGateResult, SourceMap } from "@/lib/masterWorkflow";
import { qualityGateService } from "@/lib/services/qualityGateService";
import type { ContextDocument } from "@/lib/services/contextRetrievalService";

export type StructuredGenerationResult<T> = {
  citations: string[];
  data?: T;
  error?: string;
  qualityGate: QualityGateResult;
  sourceMap: SourceMap;
};

function validateSchema<T>(data: T, requiredKeys: Array<keyof T>) {
  const missing = requiredKeys.filter((key) => data[key] === undefined || data[key] === null || data[key] === "");
  return {
    missing: missing.map(String),
    ok: missing.length === 0,
  };
}

export const aiGenerationService = {
  generateStructured<T extends Record<string, unknown>>({
    data,
    requiredKeys,
    sourceMap,
    textForQuality,
  }: {
    contextDocuments: ContextDocument[];
    data: T;
    requiredKeys: Array<keyof T>;
    sourceMap: SourceMap;
    textForQuality: string;
  }): StructuredGenerationResult<T> {
    const schema = validateSchema(data, requiredKeys);
    const qualityGate = qualityGateService.gradeOutputWithRubric(textForQuality, sourceMap);

    if (!schema.ok) {
      return {
        citations: sourceMap.retrievedContextFiles,
        error: `Structured output failed schema validation: ${schema.missing.join(", ")}`,
        qualityGate: {
          ...qualityGate,
          issues: [...qualityGate.issues, ...schema.missing.map((key) => `Missing schema field: ${key}`)],
          passed: false,
          shouldRegenerate: true,
        },
        sourceMap,
      };
    }

    if (!qualityGate.passed) {
      return {
        citations: sourceMap.retrievedContextFiles,
        data,
        error: "Generated output did not pass quality gate.",
        qualityGate,
        sourceMap,
      };
    }

    return {
      citations: sourceMap.retrievedContextFiles,
      data,
      qualityGate,
      sourceMap,
    };
  },
};
