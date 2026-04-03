import React from "react";
import { View, StyleSheet } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, ANIMATION } from "../../constants/theme";
import type { Coordinates } from "../../types/location";

let MapboxMarkerView: any = null;
try {
  const maps = require("@rnmapbox/maps");
  MapboxMarkerView = maps.MarkerView;
} catch {
  // Mapbox not available
}

interface UserLocationMarkerProps {
  coordinates: Coordinates;
}

export function UserLocationMarker({ coordinates }: UserLocationMarkerProps) {
  const content = (
    <View style={styles.wrapper}>
      <AnimatedView
        from={{ scale: 0.8, opacity: 0.6 }}
        animate={{ scale: 1.8, opacity: 0 }}
        transition={{
          type: "timing",
          duration: 2000,
          loop: true,
        }}
        style={styles.pulse}
      />
      <AnimatedView
        from={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={ANIMATION.springBouncy}
        style={styles.dot}
      />
    </View>
  );

  if (MapboxMarkerView) {
    return (
      <MapboxMarkerView
        coordinate={[coordinates.lng, coordinates.lat]}
        anchor={{ x: 0.5, y: 0.5 }}
      >
        {content}
      </MapboxMarkerView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  wrapper: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  pulse: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    top: -14,
    left: -14,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
});
