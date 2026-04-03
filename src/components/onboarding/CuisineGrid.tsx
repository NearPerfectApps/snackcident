import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { Chip } from "../ui/Chip";
import { CUISINES } from "../../constants/cuisines";
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, RADII, ANIMATION } from "../../constants/theme";

interface CuisineGridProps {
  selectedCuisines: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export function CuisineGrid({
  selectedCuisines,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: CuisineGridProps) {
  const allSelected = selectedCuisines.length === CUISINES.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>What are you craving?</Text>
        <Text style={styles.subtitle}>
          Pick your favorite cuisines. You can always change this later!
        </Text>
      </View>

      <View style={styles.toggleRow}>
        <Pressable
          onPress={allSelected ? onDeselectAll : onSelectAll}
          style={styles.toggleButton}
        >
          <Text style={styles.toggleText}>
            {allSelected ? "Deselect All" : "Select All"}
          </Text>
        </Pressable>
        <Text style={styles.countText}>
          {selectedCuisines.length}/{CUISINES.length} selected
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {CUISINES.map((cuisine, index) => (
          <AnimatedView
            key={cuisine.id}
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              ...ANIMATION.springGentle,
              delay: index * ANIMATION.staggerDelay.fast,
            }}
          >
            <Chip
              label={cuisine.label}
              emoji={cuisine.emoji}
              selected={selectedCuisines.includes(cuisine.id)}
              onPress={() => onToggle(cuisine.id)}
            />
          </AnimatedView>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  toggleButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.backgroundDark,
    borderRadius: RADII.full,
  },
  toggleText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.primary,
  },
  countText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
});
