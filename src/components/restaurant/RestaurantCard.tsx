import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, FONT_WEIGHTS, ICON_SIZES, EMOJI_SIZES, SHADOWS, ANIMATION } from "../../constants/theme";
import { formatPriceLevel, formatRating } from "../../utils/formatters";
import type { Restaurant } from "../../types/restaurant";

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: (restaurant: Restaurant) => void;
  index: number;
  userLat?: number;
  userLng?: number;
}

export function RestaurantCard({
  restaurant,
  onPress,
  index,
}: RestaurantCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <AnimatedView
      from={{ opacity: 0, translateX: -20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{
        ...ANIMATION.springGentle,
        delay: index * ANIMATION.staggerDelay.slow,
      }}
    >
      <Pressable onPress={() => onPress(restaurant)} style={styles.card}>
        <View style={styles.iconContainer}>
          {restaurant.photoUrl && !imageError ? (
            <Image
              source={{ uri: restaurant.photoUrl }}
              style={styles.photo}
              onError={() => setImageError(true)}
            />
          ) : (
            <Text style={styles.icon}>{"\ud83c\udf7d\ufe0f"}</Text>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text style={styles.address} numberOfLines={1}>
            {restaurant.address}
          </Text>
          <View style={styles.meta}>
            {restaurant.rating !== undefined && (
              <View style={styles.ratingBadge}>
                <Text style={styles.star}>{"\u2b50"}</Text>
                <Text style={styles.ratingText}>
                  {formatRating(restaurant.rating)}
                </Text>
              </View>
            )}
            {restaurant.priceLevel !== undefined && (
              <Text style={styles.price}>
                {formatPriceLevel(restaurant.priceLevel)}
              </Text>
            )}
          </View>
        </View>
        <Text style={styles.chevron}>{"\u203a"}</Text>
      </Pressable>
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.sm,
  },
  iconContainer: {
    width: ICON_SIZES.md,
    height: ICON_SIZES.md,
    borderRadius: RADII.md,
    backgroundColor: COLORS.backgroundDark,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: EMOJI_SIZES.lg,
  },
  photo: {
    width: ICON_SIZES.md,
    height: ICON_SIZES.md,
    borderRadius: RADII.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  address: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginTop: 2,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  star: {
    fontSize: FONT_SIZES.xs,
  },
  ratingText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
  },
  price: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  chevron: {
    fontSize: FONT_SIZES.xxl,
    color: COLORS.textLight,
    fontWeight: FONT_WEIGHTS.regular,
  },
});
