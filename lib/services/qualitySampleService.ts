import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export const qualitySampleService = {
  loadOutputSamples: contextRetrievalService.loadOutputSamples,
  loadQualitySamplesForStage: contextRetrievalService.loadQualitySamplesForStage,
  retrieveRelevantSamples: contextRetrievalService.retrieveRelevantSamples,
};
