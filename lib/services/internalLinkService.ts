import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export const internalLinkService = {
  loadInternalLinks: contextRetrievalService.loadInternalLinks,
  retrieveInternalLinkLibrary: contextRetrievalService.retrieveInternalLinkLibrary,
};
