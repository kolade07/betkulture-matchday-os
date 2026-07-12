import { assertSafeContent } from "@/lib/server/contentSafety";
import {
  collectionTables,
  itemToRow,
  rowToItem,
  type BackendCollection,
  type BackendItemMap,
} from "@/lib/server/backendMappers";
import { ApiError } from "@/lib/server/http";
import {
  deleteRow,
  patchRow,
  selectRow,
  selectRows,
  upsertRow,
} from "@/lib/server/supabaseRest";

type ListOptions = {
  articleId?: string;
  date?: string;
  matchId?: string;
  status?: string;
};

function queryForCollection(collection: BackendCollection, options: ListOptions) {
  const query: Record<string, string | undefined> = {};

  if (options.matchId) {
    query.match_id = `eq.${options.matchId}`;
  }

  if (options.status) {
    query.status = `eq.${options.status}`;
  }

  if (options.articleId && collection === "assets") {
    query.source_article_id = `eq.${options.articleId}`;
  }

  if (options.date && collection === "publishing") {
    query.publish_at = `gte.${options.date}T00:00:00Z`;
  }

  return query;
}

export async function listWorkflowItems<Name extends BackendCollection>(
  collection: Name,
  request: Request,
  options: ListOptions = {},
) {
  const table = collectionTables[collection];
  const rows = await selectRows<Record<string, unknown>>(
    table,
    request,
    queryForCollection(collection, options),
  );

  return rows.map((row) => rowToItem(collection, row));
}

export async function getWorkflowItem<Name extends BackendCollection>(
  collection: Name,
  request: Request,
  id: string,
) {
  const table = collectionTables[collection];
  const row = await selectRow<Record<string, unknown>>(table, request, id);

  if (!row) {
    throw new ApiError(404, `${collection} item not found.`);
  }

  return rowToItem(collection, row);
}

export async function upsertWorkflowItem<Name extends BackendCollection>(
  collection: Name,
  request: Request,
  item: BackendItemMap[Name],
) {
  assertSafeContent(item);

  const table = collectionTables[collection];
  const row = await upsertRow<Record<string, unknown>>(
    table,
    request,
    itemToRow(collection, item),
  );

  if (!row) {
    throw new ApiError(500, `${collection} item was not returned after save.`);
  }

  return rowToItem(collection, row);
}

export async function updateWorkflowItem<Name extends BackendCollection>(
  collection: Name,
  request: Request,
  id: string,
  changes: Partial<BackendItemMap[Name]>,
) {
  const existing = await getWorkflowItem(collection, request, id);
  const nextItem = { ...existing, ...changes } as BackendItemMap[Name];

  assertSafeContent(nextItem);

  const table = collectionTables[collection];
  const row = await patchRow<Record<string, unknown>>(
    table,
    request,
    id,
    itemToRow(collection, nextItem),
  );

  if (!row) {
    throw new ApiError(404, `${collection} item not found.`);
  }

  return rowToItem(collection, row);
}

export async function deleteWorkflowItem(
  collection: BackendCollection,
  request: Request,
  id: string,
) {
  await deleteRow(collectionTables[collection], request, id);
}
