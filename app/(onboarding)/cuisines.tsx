import React, { useState, useCallback } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../convex/_generated/api";
import { CuisineGrid } from "../../src/components/onboarding/CuisineGrid";
import { Button } from "../../src/components/ui/Button";
import { CUISINES, CUISINE_IDS } from "../../src/constants/cuisines";
import { COLORS, SPACING } from "../../src/constants/theme";

export default function CuisinesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const saveCuisines = useMutation(api.preferences.saveCuisines);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handleToggle = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelected([...CUISINE_IDS]);
  }, []);

  const handleDeselectAll = useCallback(() => {
    setSelected([]);
  }, []);

  const handleContinue = async () => {
    if (selected.length === 0 || saving) return;

    setSaving(true);
    try {
      await saveCuisines({ cuisines: selected });
      router.push("/(onboarding)/dietary");
    } catch (error) {
      console.error("Failed to save cuisines:", error);
      if (__DEV__) {
        router.push("/(onboarding)/dietary");
      } else {
        Alert.alert("Oops!", "Failed to save your preferences. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + SPACING.md, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.content}>
        <CuisineGrid
          selectedCuisines={selected}
          onToggle={handleToggle}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title={
            saving
              ? "Saving..."
              : selected.length === 0
              ? "Pick at least one!"
              : `Continue with ${selected.length} cuisine${selected.length > 1 ? "s" : ""}`
          }
          onPress={handleContinue}
          disabled={selected.length === 0 || saving}
          fullWidth
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingVertical: SPACING.md,
  },
});
