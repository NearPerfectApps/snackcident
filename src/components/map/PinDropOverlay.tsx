import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, FONT_WEIGHTS, SHADOWS, ANIMATION } from "../../constants/theme";
import type { Coordinates } from "../../types/location";

interface PinDropOverlayProps {
  coordinates: Coordinates;
  onUseLocation: () => void;
  onCancel: () => void;
}

export function PinDropOverlay({
  coordinates,
  onUseLocation,
  onCancel,
}: PinDropOverlayProps) {
  return (
    <AnimatedView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={ANIMATION.springGentle}
      style={styles.container}
    >
      <Text style={styles.title}>{"\ud83d\udccd"} Custom Location</Text>
      <Text style={styles.coords}>
        {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
      </Text>
      <View style={styles.buttons}>
        <Pressable onPress={onCancel} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable onPress={onUseLocation} style={styles.useButton}>
          <Text style={styles.useText}>Set Location</Text>
        </Pressable>
      </View>
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 120,
    left: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    ...SHADOWS.lg,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  coords: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginBottom: SPACING.md,
  },
  buttons: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    borderRadius: RADII.md,
    backgroundColor: COLORS.backgroundDark,
  },
  cancelText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  useButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
  },
  useText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.textOnPrimary,
  },
});
