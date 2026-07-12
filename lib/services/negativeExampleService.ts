import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export const negativeExampleService = {
  loadNegativeExamples: contextRetrievalService.loadNegativeExamples,
  retrieveNegativeExamples: contextRetrievalService.retrieveNegativeExamples,
};
