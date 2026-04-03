"use node";

import { action, ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const DEFAULT_SEARCH_RADIUS_METERS = 2000;
const MAX_RESULTS = 20;

interface CachedRestaurant {
  placeId: string;
  name: string;
  location: { lat: number; lng: number };
  address: string;
  rating?: number;
  priceLevel?: number;
  cuisineType: string;
  photoReference?: string;
  photoUrl?: string;
  fetchedAt: number;
  queryKey: string;
}

function makeQueryKey(lat: number, lng: number, cuisine: string, radius: number): string {
  // Round coordinates to ~100m precision to improve cache hit rate
  const roundedLat = Math.round(lat * 1000) / 1000;
  const roundedLng = Math.round(lng * 1000) / 1000;
  return `${roundedLat},${roundedLng}|${cuisine}|${radius}`;
}

async function fetchPhotoUrl(photoName: string, apiKey: string): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=400&skipHttpRedirect=true&key=${apiKey}`
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.photoUri as string | undefined;
  } catch {
    return undefined;
  }
}

function priceLevelToNumber(
  priceLevel: string | undefined
): number | undefined {
  if (!priceLevel) return undefined;
  const map: Record<string, number> = {
    PRICE_LEVEL_FREE: 0,
    PRICE_LEVEL_INEXPENSIVE: 1,
    PRICE_LEVEL_MODERATE: 2,
    PRICE_LEVEL_EXPENSIVE: 3,
    PRICE_LEVEL_VERY_EXPENSIVE: 4,
  };
  return map[priceLevel];
}

export const searchNearby = action({
  args: {
    lat: v.number(),
    lng: v.number(),
    cuisine: v.string(),
    cuisineType: v.optional(v.string()),
    radius: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<CachedRestaurant[]> => {
    const searchRadius = args.radius ?? DEFAULT_SEARCH_RADIUS_METERS;
    const queryKey = makeQueryKey(args.lat, args.lng, args.cuisineType ?? args.cuisine, searchRadius);

    // Check cache first
    const cached: CachedRestaurant[] = await ctx.runQuery(
      internal.restaurants.getCached,
      { queryKey }
    ) as CachedRestaurant[];

    if (cached && cached.length > 0) {
      const oldestFetch = Math.min(...cached.map((r: CachedRestaurant) => r.fetchedAt));
      if (Date.now() - oldestFetch < CACHE_TTL_MS) {
        return cached;
      }
    }

    // Fetch from Google Places API (New)
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GOOGLE_PLACES_API_KEY not set. Run: npx convex env set GOOGLE_PLACES_API_KEY <key>"
      );
    }

    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchNearby",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.location,places.formattedAddress,places.rating,places.priceLevel,places.photos,places.primaryType",
        },
        body: JSON.stringify({
          includedTypes: args.cuisineType ? [args.cuisineType] : ["restaurant"],
          maxResultCount: MAX_RESULTS,
          locationRestriction: {
            circle: {
              center: { latitude: args.lat, longitude: args.lng },
              radius: searchRadius,
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google Places API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const places = data.places ?? [];

    type GooglePlace = {
      id: string;
      displayName?: { text: string };
      location?: { latitude: number; longitude: number };
      formattedAddress?: string;
      rating?: number;
      priceLevel?: string;
      photos?: Array<{ name: string }>;
    };

    // Fetch photo URLs in parallel for all places that have a photo reference
    const photoUrls = await Promise.all(
      places.map((place: GooglePlace) =>
        place.photos?.[0]?.name
          ? fetchPhotoUrl(place.photos[0].name, apiKey)
          : Promise.resolve(undefined)
      )
    );

    // Map to our format and cache
    const fetchedAt = Date.now();
    const restaurants = places.map((place: GooglePlace, i: number) => ({
      placeId: place.id,
      name: place.displayName?.text ?? "Unknown",
      location: {
        lat: place.location?.latitude ?? args.lat,
        lng: place.location?.longitude ?? args.lng,
      },
      address: place.formattedAddress ?? "",
      rating: place.rating,
      priceLevel: priceLevelToNumber(place.priceLevel),
      cuisineType: args.cuisine,
      photoReference: place.photos?.[0]?.name,
      photoUrl: photoUrls[i],
      fetchedAt,
      queryKey,
    }));

    // Store in cache
    if (restaurants.length > 0) {
      await ctx.runMutation(internal.restaurants.cacheResults, {
        queryKey,
        restaurants,
      });
    }

    return restaurants;
  },
});
