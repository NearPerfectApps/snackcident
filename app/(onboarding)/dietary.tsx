import React, { useState, useCallback } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../convex/_generated/api";
import { DietaryList } from "../../src/components/onboarding/DietaryList";
import { Button } from "../../src/components/ui/Button";
import { COLORS, SPACING } from "../../src/constants/theme";

export default function DietaryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const saveDietary = useMutation(api.preferences.saveDietary);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handleToggle = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }, []);

  const handleFinish = async () => {
    if (saving) return;

    setSaving(true);
    try {
      await saveDietary({ dietaryRestrictions: selected });
      router.replace("/(main)");
    } catch (error) {
      console.error("Failed to save dietary preferences:", error);
      if (__DEV__) {
        router.replace("/(main)");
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
        <DietaryList
          selectedRestrictions={selected}
          onToggle={handleToggle}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title={
            saving
              ? "Saving..."
              : selected.length === 0
              ? "I eat everything! Let's go!"
              : `Done (${selected.length} restriction${selected.length > 1 ? "s" : ""})`
          }
          onPress={handleFinish}
          disabled={saving}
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
