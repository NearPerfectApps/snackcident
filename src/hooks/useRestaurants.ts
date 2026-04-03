import { useState, useCallback } from "react";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Restaurant } from "../types/restaurant";

interface UseRestaurantsReturn {
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
  search: (lat: number, lng: number, cuisine: string, cuisineType?: string, radius?: number) => Promise<Restaurant[]>;
  clear: () => void;
}

export function useRestaurants(): UseRestaurantsReturn {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchNearby = useAction(api.restaurantsActions.searchNearby);

  const search = useCallback(
    async (lat: number, lng: number, cuisine: string, cuisineType?: string, radius?: number): Promise<Restaurant[]> => {
      try {
        setLoading(true);
        setError(null);

        const results = await searchNearby({ lat, lng, cuisine, cuisineType, radius });
        const restaurants = results as unknown as Restaurant[];
        setRestaurants(restaurants);
        return restaurants;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to search restaurants"
        );
        setRestaurants([]);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [searchNearby]
  );

  const clear = useCallback(() => {
    setRestaurants([]);
    setError(null);
  }, []);

  return { restaurants, loading, error, search, clear };
}
