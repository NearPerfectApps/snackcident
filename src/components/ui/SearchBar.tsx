import React from "react";
import { View, TextInput, StyleSheet, Pressable, Text, ActivityIndicator } from "react-native";
import { AnimatedView } from "./AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, SHADOWS, ANIMATION } from "../../constants/theme";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  onClear?: () => void;
  loading?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  placeholder = "Search location...",
  onClear,
  loading = false,
}: SearchBarProps) {
  return (
    <AnimatedView
      from={{ opacity: 0, translateY: -10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={ANIMATION.springGentle}
      style={styles.container}
    >
      <Text style={styles.icon}>{"\ud83d\udd0d"}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textLight}
        returnKeyType="search"
      />
      {value.length > 0 && (
        loading
          ? <ActivityIndicator size="small" color={COLORS.textLight} style={styles.clearButton} />
          : <Pressable onPress={onClear} style={styles.clearButton}>
              <Text style={styles.clearText}>{"\u2715"}</Text>
            </Pressable>
      )}
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  icon: {
    fontSize: FONT_SIZES.lg,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    paddingVertical: SPACING.xs,
  },
  clearButton: {
    padding: SPACING.xs,
  },
  clearText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
  },
});
