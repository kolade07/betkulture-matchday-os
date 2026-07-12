import { makeItemRoute } from "@/lib/server/routeFactory";

const route = makeItemRoute("articles");

export const DELETE = route.DELETE;
export const GET = route.GET;
export const PATCH = route.PATCH;
