import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AnimatedView } from "./AnimatedView";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../../constants/theme";

interface LoadingSpinnerProps {
  message?: string;
  size?: number;
}

export function LoadingSpinner({
  message = "Loading...",
  size = 48,
}: LoadingSpinnerProps) {
  return (
    <View style={styles.container}>
      <AnimatedView
        from={{ rotate: "0deg" }}
        animate={{ rotate: "360deg" }}
        transition={{
          type: "timing",
          duration: 1000,
          loop: true,
          repeatReverse: false,
        }}
        style={[styles.spinner, { width: size, height: size }]}
      >
        <Text style={[styles.emoji, { fontSize: size * 0.7 }]}>
          {"\ud83c\udf55"}
        </Text>
      </AnimatedView>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  spinner: {
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    textAlign: "center",
  },
  message: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
