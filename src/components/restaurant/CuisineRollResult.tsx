import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, EMOJI_SIZES, ANIMATION } from "../../constants/theme";
import type { CuisineOption } from "../../constants/cuisines";

interface CuisineRollResultProps {
  cuisine: CuisineOption;
}

export function CuisineRollResult({ cuisine }: CuisineRollResultProps) {
  return (
    <View style={styles.container}>
      <AnimatedView
        from={{ scale: 0, rotate: "-180deg" }}
        animate={{ scale: 1, rotate: "0deg" }}
        transition={ANIMATION.springWobble}
      >
        <Text style={styles.emoji}>{cuisine.emoji}</Text>
      </AnimatedView>

      <AnimatedView
        from={{ opacity: 0, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          ...ANIMATION.springGentle,
          delay: 200,
        }}
      >
        <Text style={styles.label}>Tonight's vibe:</Text>
        <Text style={styles.cuisine}>{cuisine.label}</Text>
      </AnimatedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  emoji: {
    fontSize: EMOJI_SIZES.hero,
  },
  label: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  cuisine: {
    fontSize: FONT_SIZES.hero,
    fontWeight: FONT_WEIGHTS.extrabold,
    color: COLORS.primary,
    textAlign: "center",
  },
});
