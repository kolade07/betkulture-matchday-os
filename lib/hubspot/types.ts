export type HubSpotObjectType = "companies" | "contacts" | "deals" | "tickets" | "notes" | "tasks";

export type HubSpotProperties = Record<string, string | number | boolean | undefined>;

export type HubSpotObjectInput = {
  idProperty?: string;
  id?: string;
  properties: HubSpotProperties;
};

export type HubSpotAssociationTarget = {
  id: string;
  type: HubSpotObjectType;
};
