import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useOnboardingStatus() {
  const preferences = useQuery(api.preferences.getPreferences);

  return {
    isOnboarded: preferences?.onboardingComplete ?? false,
    isLoading: preferences === undefined,
    preferences,
  };
}
