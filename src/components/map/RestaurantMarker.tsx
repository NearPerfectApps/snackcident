import React, { useState } from "react";
import { Text, StyleSheet, Pressable, View, Image } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, RADII, SPACING, SHADOWS, FONT_SIZES, FONT_WEIGHTS, ANIMATION } from "../../constants/theme";
import type { Restaurant } from "../../types/restaurant";

let MapboxMarkerView: any = null;
try {
  const maps = require("@rnmapbox/maps");
  MapboxMarkerView = maps.MarkerView;
} catch {
  // Mapbox not available
}

interface RestaurantMarkerProps {
  restaurant: Restaurant;
  onPress: (restaurant: Restaurant) => void;
  index: number;
}

export function RestaurantMarker({
  restaurant,
  onPress,
  index,
}: RestaurantMarkerProps) {
  const [imageError, setImageError] = useState(false);
  const showPhoto = !!restaurant.photoUrl && !imageError;

  const content = (
    <AnimatedView
      from={{ scale: 0, translateY: -20 }}
      animate={{ scale: 1, translateY: 0 }}
      transition={{
        ...ANIMATION.springBouncy,
        delay: index * ANIMATION.staggerDelay.normal,
      }}
    >
      <Pressable onPress={() => onPress(restaurant)} style={styles.marker}>
        {showPhoto ? (
          <Image
            source={{ uri: restaurant.photoUrl }}
            style={styles.photo}
            onError={() => setImageError(true)}
          />
        ) : (
          <Text style={styles.emoji}>{"\ud83c\udf7d\ufe0f"}</Text>
        )}
        {restaurant.rating && (
          <Text style={styles.rating}>
            {"\u2b50"} {restaurant.rating.toFixed(1)}
          </Text>
        )}
      </Pressable>
      <View style={styles.arrow} />
    </AnimatedView>
  );

  if (MapboxMarkerView) {
    return (
      <MapboxMarkerView
        coordinate={[restaurant.location.lng, restaurant.location.lat]}
        anchor={{ x: 0.5, y: 1 }}
      >
        {content}
      </MapboxMarkerView>
    );
  }

  // Fallback: just render nothing (markers only make sense on a real map)
  return null;
}

const styles = StyleSheet.create({
  marker: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: SPACING.xs,
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.primary,
    ...SHADOWS.md,
  },
  photo: {
    width: 52,
    height: 52,
    borderRadius: RADII.sm,
  },
  emoji: {
    fontSize: FONT_SIZES.xl,
    width: 52,
    textAlign: "center",
  },
  rating: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.primary,
    marginTop: 2,
  },
  arrow: {
    width: 10,
    height: 10,
    backgroundColor: COLORS.primary,
    transform: [{ rotate: "45deg" }],
    alignSelf: "center",
    marginTop: -6,
  },
});
