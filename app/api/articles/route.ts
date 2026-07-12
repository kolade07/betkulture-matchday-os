import { makeCollectionRoute } from "@/lib/server/routeFactory";

const route = makeCollectionRoute("articles");

export const GET = route.GET;
export const POST = route.POST;
