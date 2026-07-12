import { apiError, created, noContent, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import {
  deleteWorkflowItem,
  getWorkflowItem,
  listWorkflowItems,
  updateWorkflowItem,
  upsertWorkflowItem,
} from "@/lib/server/workflowRepository";
import type {
  BackendCollection,
  BackendItemMap,
} from "@/lib/server/backendMappers";

type RouteParams = Promise<{
  id: string;
}>;

export function makeCollectionRoute<Name extends BackendCollection>(collection: Name) {
  return {
    async GET(request: Request) {
      try {
        const url = new URL(request.url);
        const data = await listWorkflowItems(collection, request, {
          articleId: url.searchParams.get("articleId") ?? undefined,
          date: url.searchParams.get("date") ?? undefined,
          matchId: url.searchParams.get("matchId") ?? undefined,
          status: url.searchParams.get("status") ?? undefined,
        });

        return ok(data);
      } catch (error) {
        return apiError(error);
      }
    },

    async POST(request: Request) {
      try {
        requireWriteAccess(request);
        const payload = await readJson<BackendItemMap[Name]>(request);
        const data = await upsertWorkflowItem(collection, request, payload);

        return created(data);
      } catch (error) {
        return apiError(error);
      }
    },
  };
}

export function makeItemRoute<Name extends BackendCollection>(collection: Name) {
  return {
    async DELETE(request: Request, context: { params: RouteParams }) {
      try {
        requireWriteAccess(request);
        const { id } = await context.params;
        await deleteWorkflowItem(collection, request, decodeURIComponent(id));

        return noContent();
      } catch (error) {
        return apiError(error);
      }
    },

    async GET(request: Request, context: { params: RouteParams }) {
      try {
        const { id } = await context.params;
        const data = await getWorkflowItem(collection, request, decodeURIComponent(id));

        return ok(data);
      } catch (error) {
        return apiError(error);
      }
    },

    async PATCH(request: Request, context: { params: RouteParams }) {
      try {
        requireWriteAccess(request);
        const { id } = await context.params;
        const payload = await readJson<Partial<BackendItemMap[Name]>>(request);
        const data = await updateWorkflowItem(
          collection,
          request,
          decodeURIComponent(id),
          payload,
        );

        return ok(data);
      } catch (error) {
        return apiError(error);
      }
    },
  };
}
