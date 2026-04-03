import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { AnimatedView } from "./AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, FONT_WEIGHTS, SHADOWS, ANIMATION } from "../../constants/theme";

interface ChipProps {
  label: string;
  emoji?: string;
  selected: boolean;
  onPress: () => void;
  size?: "sm" | "md";
}

export function Chip({
  label,
  emoji,
  selected,
  onPress,
  size = "md",
}: ChipProps) {
  return (
    <Pressable onPress={onPress}>
      <AnimatedView
        animate={{
          scale: selected ? 1.05 : 1,
        }}
        transition={ANIMATION.springBouncy}
        style={[
          styles.chip,
          size === "sm" && styles.chipSm,
          { backgroundColor: selected ? COLORS.primary : COLORS.surface },
          selected && SHADOWS.sm,
        ]}
      >
        {emoji && (
          <Text style={[styles.emoji, size === "sm" && styles.emojiSm]}>
            {emoji}
          </Text>
        )}
        <Text
          style={[
            styles.label,
            size === "sm" && styles.labelSm,
            { color: COLORS.text },
          ]}
        >
          {label}
        </Text>
      </AnimatedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: SPACING.xs,
  },
  chipSm: {
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 4,
  },
  emoji: {
    fontSize: FONT_SIZES.lg,
  },
  emojiSm: {
    fontSize: FONT_SIZES.md,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  labelSm: {
    fontSize: FONT_SIZES.sm,
  },
});
