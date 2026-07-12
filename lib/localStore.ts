import {
  articles,
  assets,
  matches,
  publishingItems,
  scorecardItems,
} from "@/lib/seedData";
import type {
  Article,
  Match,
  MediaAsset,
  PublishingItem,
  ScorecardItem,
} from "@/lib/types";

type Identified = {
  id: string;
};

export type CollectionMap = {
  articles: Article[];
  assets: MediaAsset[];
  matches: Match[];
  publishing: PublishingItem[];
  scorecard: ScorecardItem[];
};

export type CollectionName = keyof CollectionMap;

const storagePrefix = "betkulture.matchday-os";

const seedCollections: CollectionMap = {
  articles,
  assets,
  matches,
  publishing: publishingItems,
  scorecard: scorecardItems,
};

function getStorageKey(name: CollectionName) {
  return `${storagePrefix}.${name}`;
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function cloneSeed<Name extends CollectionName>(name: Name): CollectionMap[Name] {
  return JSON.parse(JSON.stringify(seedCollections[name])) as CollectionMap[Name];
}

export function loadCollection<Name extends CollectionName>(name: Name): CollectionMap[Name] {
  if (!canUseStorage()) {
    return cloneSeed(name);
  }

  const key = getStorageKey(name);
  const storedValue = window.localStorage.getItem(key);

  if (!storedValue) {
    const seedData = cloneSeed(name);
    saveCollection(name, seedData);

    return seedData;
  }

  try {
    return JSON.parse(storedValue) as CollectionMap[Name];
  } catch {
    const seedData = cloneSeed(name);
    saveCollection(name, seedData);

    return seedData;
  }
}

export function saveCollection<Name extends CollectionName>(
  name: Name,
  data: CollectionMap[Name],
) {
  if (!canUseStorage()) {
    return data;
  }

  window.localStorage.setItem(getStorageKey(name), JSON.stringify(data));

  return data;
}

export function upsertItem<Name extends CollectionName>(
  collectionName: Name,
  item: CollectionMap[Name][number] & Identified,
) {
  const collection = loadCollection(collectionName);
  const nextCollection = [
    item,
    ...(collection as Identified[]).filter((currentItem) => currentItem.id !== item.id),
  ] as CollectionMap[Name];

  return saveCollection(collectionName, nextCollection);
}

export function updateItem<Name extends CollectionName>(
  collectionName: Name,
  id: string,
  changes: Partial<CollectionMap[Name][number]>,
) {
  const collection = loadCollection(collectionName);
  const nextCollection = (collection as Identified[]).map((item) =>
    item.id === id ? { ...item, ...changes } : item,
  ) as CollectionMap[Name];

  return saveCollection(collectionName, nextCollection);
}

export function deleteItem<Name extends CollectionName>(collectionName: Name, id: string) {
  const collection = loadCollection(collectionName);
  const nextCollection = (collection as Identified[]).filter((item) => item.id !== id) as
    CollectionMap[Name];

  return saveCollection(collectionName, nextCollection);
}
