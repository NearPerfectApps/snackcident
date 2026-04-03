import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";
import { useAuth } from "../src/hooks/useAuth";
import { useOnboardingStatus } from "../src/hooks/useOnboardingStatus";
import { LoadingSpinner } from "../src/components/ui/LoadingSpinner";
import { COLORS } from "../src/constants/theme";

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isOnboarded, isLoading: onboardingLoading } = useOnboardingStatus();

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace("/(auth)/sign-in");
      return;
    }

    if (onboardingLoading) return;

    if (!isOnboarded) {
      router.replace("/(onboarding)/cuisines");
    } else {
      router.replace("/(main)");
    }
  }, [isAuthenticated, authLoading, isOnboarded, onboardingLoading, router]);

  return (
    <View style={styles.container}>
      <LoadingSpinner message="Getting things ready..." />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
});
