import React from "react";
import { Text, StyleSheet, View } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, RADII, SHADOWS, FONT_SIZES, ANIMATION } from "../../constants/theme";
import type { Coordinates } from "../../types/location";

let MapboxMarkerView: any = null;
try {
  const maps = require("@rnmapbox/maps");
  MapboxMarkerView = maps.MarkerView;
} catch {
  // Mapbox not available
}

interface DroppedPinMarkerProps {
  coordinates: Coordinates;
}

export function DroppedPinMarker({ coordinates }: DroppedPinMarkerProps) {
  const content = (
    <AnimatedView
      from={{ scale: 0, translateY: -20 }}
      animate={{ scale: 1, translateY: 0 }}
      transition={ANIMATION.springBouncy}
    >
      <View style={styles.marker}>
        <Text style={styles.emoji}>{"\ud83d\udccd"}</Text>
      </View>
      <View style={styles.arrow} />
    </AnimatedView>
  );

  if (MapboxMarkerView) {
    return (
      <MapboxMarkerView
        coordinate={[coordinates.lng, coordinates.lat]}
        anchor={{ x: 0.5, y: 1 }}
      >
        {content}
      </MapboxMarkerView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  marker: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.full,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.accent,
    ...SHADOWS.md,
  },
  emoji: {
    fontSize: FONT_SIZES.xl,
  },
  arrow: {
    width: 10,
    height: 10,
    backgroundColor: COLORS.accent,
    transform: [{ rotate: "45deg" }],
    alignSelf: "center",
    marginTop: -6,
  },
});
