import { useState, useEffect, useRef, useCallback } from "react";
import { CONFIG } from "../constants/config";
import type { Coordinates, GeocodingSuggestion } from "../types/location";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;
const MAX_RESULTS = 5;

interface MapboxV6Feature {
  properties: {
    mapbox_id: string;
    name: string;
    place_formatted?: string;
    full_address?: string;
  };
  geometry: {
    coordinates: [number, number]; // [lng, lat]
  };
}

function normalise(feature: MapboxV6Feature): GeocodingSuggestion {
  const { properties, geometry } = feature;
  return {
    id: properties.mapbox_id,
    primaryText: properties.name,
    secondaryText: properties.place_formatted ?? "",
    coordinates: { lat: geometry.coordinates[1], lng: geometry.coordinates[0] },
    placeName: properties.full_address ?? properties.place_formatted ?? properties.name,
  };
}

interface UseLocationSearchReturn {
  suggestions: GeocodingSuggestion[];
  loading: boolean;
  hasSearched: boolean;
  clearSuggestions: () => void;
}

export function useLocationSearch(
  query: string,
  proximity: Coordinates | null
): UseLocationSearchReturn {
  const [suggestions, setSuggestions] = useState<GeocodingSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setLoading(false);
    setHasSearched(false);
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (query.trim().length < MIN_QUERY_LENGTH) {
      abortRef.current?.abort();
      setSuggestions([]);
      setLoading(false);
      setHasSearched(false);
      return;
    }

    setLoading(true);

    timerRef.current = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const proximityParam = proximity
          ? `&proximity=${proximity.lng},${proximity.lat}`
          : "";
        // No `types` filter — v6 doesn't support `poi` as a type and omitting
        // it returns all feature types including landmarks and POIs.
        const url =
          `https://api.mapbox.com/search/geocode/v6/forward` +
          `?q=${encodeURIComponent(query.trim())}` +
          `&access_token=${CONFIG.mapboxAccessToken}` +
          `&limit=${MAX_RESULTS}` +
          proximityParam;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`Geocoding error: ${res.status}`);

        const data = await res.json();
        setSuggestions((data.features ?? []).map(normalise));
        setHasSearched(true);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSuggestions([]);
          setHasSearched(true);
        }
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, proximity?.lat, proximity?.lng]);

  return { suggestions, loading, hasSearched, clearSuggestions };
}
