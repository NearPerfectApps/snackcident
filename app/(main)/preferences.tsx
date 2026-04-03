import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../../convex/_generated/api";
import { Chip } from "../../src/components/ui/Chip";
import { CUISINES, CUISINE_IDS } from "../../src/constants/cuisines";
import { DIETARY_OPTIONS } from "../../src/constants/dietary";
import {
  COLORS,
  SPACING,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADII,
  SHADOWS,
} from "../../src/constants/theme";

export default function PreferencesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuthActions();
  const preferences = useQuery(api.preferences.getPreferences);
  const updatePreferences = useMutation(api.preferences.updatePreferences);
  const deleteAccountMutation = useMutation(api.users.deleteAccount);

  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (preferences) {
      setSelectedCuisines(preferences.cuisines ?? []);
      setSelectedDietary(preferences.dietaryRestrictions ?? []);
    }
  }, [preferences]);

  const handleToggleCuisine = useCallback((id: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }, []);

  const handleToggleDietary = useCallback((id: string) => {
    setSelectedDietary((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }, []);

  const allSelected = selectedCuisines.length === CUISINES.length;
  const handleToggleAll = useCallback(() => {
    setSelectedCuisines(allSelected ? [] : [...CUISINE_IDS]);
  }, [allSelected]);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updatePreferences({
        cuisines: selectedCuisines,
        dietaryRestrictions: selectedDietary,
      });
      router.back();
    } catch {
      Alert.alert("Oops!", "Failed to save preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete account",
      "This will permanently delete your account and all your preferences. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccountMutation();
              await signOut();
            } catch {
              Alert.alert(
                "Error",
                "Failed to delete account. Please try again."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Fixed header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.headerSide}>
          <Text style={styles.backText}>{"‹"} Back</Text>
        </Pressable>
        <Text style={styles.title}>Preferences</Text>
        <Pressable onPress={handleSave} disabled={saving} hitSlop={8} style={styles.headerSide}>
          <Text style={[styles.saveText, saving && styles.saveTextDisabled]}>
            {saving ? "Saving…" : "Save"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + SPACING.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Cuisines section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {"\ud83c\udf7d\ufe0f"} Cuisines
            </Text>
            <Pressable onPress={handleToggleAll} hitSlop={8}>
              <Text style={styles.toggleAllText}>
                {allSelected ? "Deselect all" : "Select all"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.sectionSubtitle}>
            {selectedCuisines.length} of {CUISINES.length} selected
          </Text>
          <View style={styles.chipGrid}>
            {CUISINES.map((cuisine) => (
              <Chip
                key={cuisine.id}
                label={cuisine.label}
                emoji={cuisine.emoji}
                selected={selectedCuisines.includes(cuisine.id)}
                onPress={() => handleToggleCuisine(cuisine.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        {/* Dietary section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {"\ud83e\udd57"} Dietary
            </Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Leave empty if you eat everything!
          </Text>
          <View style={styles.dietaryList}>
            {DIETARY_OPTIONS.map((option) => (
              <View key={option.id} style={styles.dietaryRow}>
                <Chip
                  label={option.label}
                  emoji={option.emoji}
                  selected={selectedDietary.includes(option.id)}
                  onPress={() => handleToggleDietary(option.id)}
                />
                <Text style={styles.dietaryDescription}>
                  {option.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        {/* Account section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{"\ud83d\udc64"} Account</Text>

          <Pressable onPress={handleLogout} style={styles.accountButton}>
            <Text style={styles.accountButtonText}>Log out</Text>
          </Pressable>

          <Pressable onPress={handleDeleteAccount} style={[styles.accountButton, styles.deleteButton]}>
            <Text style={[styles.accountButtonText, styles.deleteButtonText]}>
              Delete account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
  headerSide: {
    width: 72,
  },
  backText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  saveText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: "right",
  },
  saveTextDisabled: {
    color: COLORS.textLight,
  },
  scroll: {
    paddingTop: SPACING.lg,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginBottom: SPACING.md,
  },
  toggleAllText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  dietaryList: {
    gap: SPACING.md,
  },
  dietaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  dietaryDescription: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: SPACING.lg,
  },
  accountButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    ...SHADOWS.sm,
  },
  accountButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
  },
  deleteButton: {
    borderColor: COLORS.error,
    backgroundColor: "rgba(239, 83, 80, 0.05)",
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});
