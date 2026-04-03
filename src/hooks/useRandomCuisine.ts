import { useState, useCallback } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CUISINES } from "../constants/cuisines";

interface UseRandomCuisineReturn {
  selectedCuisine: (typeof CUISINES)[number] | null;
  roll: () => (typeof CUISINES)[number] | null;
  poolSize: number;
  isRolling: boolean;
  setIsRolling: (v: boolean) => void;
}

export function useRandomCuisine(): UseRandomCuisineReturn {
  const [selectedCuisine, setSelectedCuisine] = useState<
    (typeof CUISINES)[number] | null
  >(null);
  const [isRolling, setIsRolling] = useState(false);

  const preferences = useQuery(api.preferences.getPreferences);

  const pool = preferences?.cuisines?.length
    ? CUISINES.filter((c) => preferences.cuisines.includes(c.id))
    : [...CUISINES];

  const roll = useCallback(() => {
    const currentPool =
      preferences?.cuisines?.length
        ? CUISINES.filter((c) => preferences.cuisines.includes(c.id))
        : [...CUISINES];

    const randomIndex = Math.floor(Math.random() * currentPool.length);
    const picked = currentPool[randomIndex];
    setSelectedCuisine(picked);
    return picked;
  }, [preferences]);

  return { selectedCuisine, roll, poolSize: pool.length, isRolling, setIsRolling };
}
