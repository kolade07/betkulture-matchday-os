import { makeCollectionRoute } from "@/lib/server/routeFactory";

const route = makeCollectionRoute("shepherd");

export const GET = route.GET;
export const POST = route.POST;
