import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

export const brandRuleService = {
  loadBrandRules: contextRetrievalService.loadBrandRules,
  retrieveBannedPhrases: contextRetrievalService.retrieveBannedPhrases,
  retrieveResponsibleLanguageRules: contextRetrievalService.retrieveResponsibleLanguageRules,
  retrieveToneRules: contextRetrievalService.retrieveToneRules,
  retrieveVoiceRules: contextRetrievalService.retrieveVoiceRules,
};
