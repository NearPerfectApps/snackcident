import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { RestaurantCard } from "./RestaurantCard";
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, EMOJI_SIZES, RADII, SHADOWS } from "../../constants/theme";
import type { Restaurant } from "../../types/restaurant";

type SortBy = "rating" | "distance";

interface RestaurantListProps {
  restaurants: Restaurant[];
  onPressRestaurant: (restaurant: Restaurant) => void;
  loading?: boolean;
  userLat?: number;
  userLng?: number;
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function RestaurantList({
  restaurants,
  onPressRestaurant,
  loading = false,
  userLat,
  userLng,
}: RestaurantListProps) {
  const [sortBy, setSortBy] = useState<SortBy>("rating");

  const sorted = useMemo(() => {
    if (sortBy === "distance" && userLat !== undefined && userLng !== undefined) {
      return [...restaurants].sort(
        (a, b) =>
          haversineDistance(userLat, userLng, a.location.lat, a.location.lng) -
          haversineDistance(userLat, userLng, b.location.lat, b.location.lng)
      );
    }
    return [...restaurants].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  }, [restaurants, sortBy, userLat, userLng]);

  if (!loading && restaurants.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>{"\ud83d\ude14"}</Text>
        <Text style={styles.emptyTitle}>No restaurants found</Text>
        <Text style={styles.emptyText}>
          Try a different cuisine or expand your search area
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      <View style={styles.sortRow}>
        <Pressable
          onPress={() => setSortBy("rating")}
          style={[styles.sortChip, sortBy === "rating" && styles.sortChipActive]}
        >
          <Text style={[styles.sortChipText, sortBy === "rating" && styles.sortChipTextActive]}>
            {"\u2b50"} Rating
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSortBy("distance")}
          style={[styles.sortChip, sortBy === "distance" && styles.sortChipActive]}
        >
          <Text style={[styles.sortChipText, sortBy === "distance" && styles.sortChipTextActive]}>
            {"\ud83d\udccd"} Distance
          </Text>
        </Pressable>
      </View>

      {sorted.map((item, index) => (
        <React.Fragment key={item.placeId || item._id || String(index)}>
          {index > 0 && <View style={styles.separator} />}
          <RestaurantCard restaurant={item} onPress={onPressRestaurant} index={index} />
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: SPACING.xxl,
  },
  sortRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  sortChip: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundDark,
  },
  sortChipActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  sortChipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
  sortChipTextActive: {
    color: COLORS.textOnPrimary,
  },
  separator: {
    height: SPACING.sm,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xxl,
    gap: SPACING.sm,
  },
  emptyEmoji: {
    fontSize: EMOJI_SIZES.xxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
