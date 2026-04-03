export const CONFIG = {
  convexUrl: process.env.EXPO_PUBLIC_CONVEX_URL ?? "",
  mapboxAccessToken: process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "",

  // Map defaults
  defaultMapZoom: 14,
  searchRadiusMeters: 2000,
  maxSearchResults: 20,

  // Cache
  cacheTTLMs: 24 * 60 * 60 * 1000, // 24 hours

  // Location
  locationUpdateInterval: 10000, // 10 seconds
  locationDistanceFilter: 50, // meters
} as const;
