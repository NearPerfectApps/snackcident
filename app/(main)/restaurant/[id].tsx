import React from "react";
import { View, Text, StyleSheet, Linking, Platform } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AnimatedView } from "../../../src/components/ui/AnimatedView";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../../src/components/ui/Button";
import { COLORS, SPACING, FONT_SIZES, RADII, SHADOWS } from "../../../src/constants/theme";
import { formatPriceLevel, formatRating } from "../../../src/utils/formatters";

export default function RestaurantDetail() {
  const params = useLocalSearchParams<{
    id: string;
    name: string;
    address: string;
    rating: string;
    priceLevel: string;
    lat: string;
    lng: string;
    placeId: string;
  }>();
  const insets = useSafeAreaInsets();

  const rating = params.rating ? parseFloat(params.rating) : undefined;
  const priceLevel = params.priceLevel
    ? parseInt(params.priceLevel, 10)
    : undefined;

  const handleNavigate = () => {
    const lat = params.lat;
    const lng = params.lng;
    if (!lat || !lng) return;
    const label = encodeURIComponent(params.name || "Restaurant");

    const url =
      Platform.OS === "ios"
        ? `maps://app?daddr=${lat},${lng}&q=${label}`
        : `google.navigation:q=${lat},${lng}`;

    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      );
    });
  };

  const handleViewOnGoogle = () => {
    if (params.placeId) {
      Linking.openURL(
        `https://www.google.com/maps/place/?q=place_id:${params.placeId}`
      );
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + SPACING.md }]}>
      <AnimatedView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "spring", damping: 20 }}
        style={styles.card}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{"\ud83c\udf7d\ufe0f"}</Text>
        </View>

        <Text style={styles.name} numberOfLines={3}>
          {params.name || "Restaurant"}
        </Text>
        <Text style={styles.address} numberOfLines={2}>
          {params.address || "Address unavailable"}
        </Text>

        <View style={styles.badges}>
          {rating !== undefined && (
            <View style={styles.badge}>
              <Text style={styles.badgeEmoji}>{"\u2b50"}</Text>
              <Text style={styles.badgeText}>{formatRating(rating)}</Text>
            </View>
          )}
          {priceLevel !== undefined && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {formatPriceLevel(priceLevel)}
              </Text>
            </View>
          )}
        </View>
      </AnimatedView>

      <View style={styles.actions}>
        <Button
          title={"\ud83d\udccd Navigate There"}
          onPress={handleNavigate}
          variant="primary"
          fullWidth
          size="lg"
        />
        {params.placeId ? (
          <Button
            title="View on Google Maps"
            onPress={handleViewOnGoogle}
            variant="ghost"
            fullWidth
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    alignItems: "center",
    ...SHADOWS.md,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.backgroundDark,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  icon: {
    fontSize: 40,
  },
  name: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: SPACING.xs,
  },
  address: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: SPACING.md,
  },
  badges: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.backgroundDark,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    gap: SPACING.xs,
  },
  badgeEmoji: {
    fontSize: FONT_SIZES.md,
  },
  badgeText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.text,
  },
  actions: {
    marginTop: "auto",
    gap: SPACING.sm,
  },
});
