import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export const contextManifestService = {
  loadContextManifest: contextRetrievalService.loadContextManifest,
  validateContextFiles: contextRetrievalService.validateContextFiles,
};
