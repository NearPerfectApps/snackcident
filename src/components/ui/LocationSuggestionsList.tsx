import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import {
  COLORS,
  RADII,
  SPACING,
  FONT_SIZES,
  FONT_WEIGHTS,
  SHADOWS,
} from "../../constants/theme";
import type { GeocodingSuggestion } from "../../types/location";

interface LocationSuggestionsListProps {
  suggestions: GeocodingSuggestion[];
  loading: boolean;
  hasSearched: boolean;
  onSelect: (suggestion: GeocodingSuggestion) => void;
  onDismiss: () => void;
}

export function LocationSuggestionsList({
  suggestions,
  loading,
  hasSearched,
  onSelect,
  onDismiss,
}: LocationSuggestionsListProps) {
  const showEmpty = hasSearched && !loading && suggestions.length === 0;
  const visible = loading || suggestions.length > 0 || showEmpty;
  if (!visible) return null;

  return (
    <>
      <Pressable style={styles.backdrop} onPress={onDismiss} />

      <View style={styles.dropdown}>
        {loading && suggestions.length === 0 ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={COLORS.textLight} />
          </View>
        ) : showEmpty ? (
          <View style={styles.emptyRow}>
            <Text style={styles.emptyText}>No results found</Text>
          </View>
        ) : (
          suggestions.map((item, index) => (
            <SuggestionRow
              key={item.id}
              item={item}
              isLast={index === suggestions.length - 1}
              onSelect={onSelect}
            />
          ))
        )}
      </View>
    </>
  );
}

// Extracted to avoid re-creating inline onPress closures
function SuggestionRow({
  item,
  isLast,
  onSelect,
}: {
  item: GeocodingSuggestion;
  isLast: boolean;
  onSelect: (s: GeocodingSuggestion) => void;
}) {
  const handlePress = useCallback(() => onSelect(item), [item, onSelect]);

  return (
    <>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <Text style={styles.pin}>{"\ud83d\udccd"}</Text>
        <View style={styles.textBlock}>
          <Text style={styles.primary} numberOfLines={1}>
            {item.primaryText}
          </Text>
          {item.secondaryText.length > 0 && (
            <Text style={styles.secondary} numberOfLines={1}>
              {item.secondaryText}
            </Text>
          )}
        </View>
      </Pressable>
      {!isLast && <View style={styles.separator} />}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    // Extend far beyond screen bounds to catch all taps
    top: -2000,
    bottom: -2000,
    left: -1000,
    right: -1000,
    zIndex: 18,
  },
  dropdown: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    overflow: "hidden",
    zIndex: 19,
    ...SHADOWS.lg,
  },
  loadingRow: {
    paddingVertical: SPACING.md,
    alignItems: "center",
  },
  emptyRow: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    alignItems: "center",
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  rowPressed: {
    backgroundColor: COLORS.backgroundDark,
  },
  pin: {
    fontSize: FONT_SIZES.md,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  primary: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
  },
  secondary: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: SPACING.md,
  },
});
