import { makeItemRoute } from "@/lib/server/routeFactory";

const route = makeItemRoute("publishing");

export const DELETE = route.DELETE;
export const GET = route.GET;
export const PATCH = route.PATCH;
