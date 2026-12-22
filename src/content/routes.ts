import routeData from "../routes.json";
import type { ContentSource, RouteMetadata } from "./types";

/** Typed view of the single route list consumed by the prerender script. */
export const routes: readonly RouteMetadata[] = routeData.map((route) => ({
  ...route,
  source: route.source as ContentSource,
}));
