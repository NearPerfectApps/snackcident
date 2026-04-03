import { useState, useEffect, useCallback } from "react";
import * as Location from "expo-location";
import type { Coordinates } from "../types/location";
import { CONFIG } from "../constants/config";

interface UseLocationReturn {
  coordinates: Coordinates | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useLocation(): UseLocationReturn {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getLocation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setCoordinates({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to get location"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") return;

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: CONFIG.locationUpdateInterval,
          distanceInterval: CONFIG.locationDistanceFilter,
        },
        (location) => {
          setCoordinates({
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          });
        }
      );
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  return { coordinates, loading, error, refresh: getLocation };
}
