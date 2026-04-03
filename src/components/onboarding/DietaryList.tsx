import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { Chip } from "../ui/Chip";
import { DIETARY_OPTIONS } from "../../constants/dietary";
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, ANIMATION } from "../../constants/theme";

interface DietaryListProps {
  selectedRestrictions: string[];
  onToggle: (id: string) => void;
}

export function DietaryList({
  selectedRestrictions,
  onToggle,
}: DietaryListProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Any dietary needs?</Text>
        <Text style={styles.subtitle}>
          Skip this if you eat everything! No judgment.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {DIETARY_OPTIONS.map((option, index) => (
          <AnimatedView
            key={option.id}
            from={{ opacity: 0, translateX: -20 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{
              ...ANIMATION.springGentle,
              delay: index * ANIMATION.staggerDelay.normal,
            }}
          >
            <View style={styles.optionRow}>
              <Chip
                label={option.label}
                emoji={option.emoji}
                selected={selectedRestrictions.includes(option.id)}
                onPress={() => onToggle(option.id)}
              />
              <Text style={styles.description}>{option.description}</Text>
            </View>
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
  list: {
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  description: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
});
