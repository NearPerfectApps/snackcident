import React, { useRef, useImperativeHandle, forwardRef, useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";
import { CONFIG } from "../../constants/config";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  EMOJI_SIZES,
  SPACING,
} from "../../constants/theme";
import { makeCircleGeoJSON } from "../../utils/geo";
import type { Coordinates } from "../../types/location";

export interface MapViewRef {
  flyTo: (coords: Coordinates, zoom?: number) => void;
}

interface MapViewProps {
  center: Coordinates | null;
  onPress?: (coords: Coordinates) => void;
  onRegionChange?: (coords: Coordinates) => void;
  radiusCenter?: Coordinates | null;
  radiusMeters?: number;
  children?: React.ReactNode;
}

// Try to load Mapbox — it requires native code (dev build)
let Mapbox: typeof import("@rnmapbox/maps") | null = null;
try {
  Mapbox = require("@rnmapbox/maps");
  Mapbox!.default.setAccessToken(CONFIG.mapboxAccessToken);
} catch {
  // Mapbox native code not available (Expo Go)
}

export const AppMapView = forwardRef<MapViewRef, MapViewProps>(
  function AppMapView(
    { center, onPress, radiusCenter, radiusMeters, children },
    ref,
  ) {
    const cameraRef = useRef<any>(null);

    useImperativeHandle(ref, () => ({
      flyTo: (coords: Coordinates, zoom?: number) => {
        cameraRef.current?.setCamera?.({
          centerCoordinate: [coords.lng, coords.lat],
          zoomLevel: zoom ?? 14,
          animationMode: "flyTo",
          animationDuration: 1500,
        });
      },
    }));

    const circleGeoJSON = useMemo(() => {
      if (!radiusCenter || !radiusMeters) return null;
      return makeCircleGeoJSON(radiusCenter, radiusMeters);
    }, [radiusCenter?.lat, radiusCenter?.lng, radiusMeters]);

    // Fallback for Expo Go (no native Mapbox)
    if (!Mapbox) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.fallbackEmoji}>{"\ud83d\uddfa\ufe0f"}</Text>
          <Text style={styles.fallbackTitle}>Map Preview</Text>
          <Text style={styles.fallbackText}>
            Mapbox requires a dev build.{"\n"}
            Run: npx expo run:ios
          </Text>
          {center && (
            <Text style={styles.fallbackCoords}>
              {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
            </Text>
          )}
          {children}
        </View>
      );
    }

    const {
      default: MapboxGL,
      Camera,
      MapView: RNMapView,
      ShapeSource,
      FillLayer,
      LineLayer,
    } = Mapbox;

    return (
      <RNMapView
        style={styles.map}
        styleURL="mapbox://styles/mapbox/light-v11"
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled
        compassViewPosition={3}
        scaleBarPosition={{ bottom: 16, left: 16 }}
        onPress={(feature: any) => {
          if (onPress && feature.geometry?.type === "Point") {
            const [lng, lat] = feature.geometry.coordinates;
            onPress({ lat, lng });
          }
        }}
      >
        <Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate: center
              ? [center.lng, center.lat]
              : [2.3522, 48.8566],
            zoomLevel: 14,
            padding: {
              paddingTop: 120,
              paddingBottom: 200,
              paddingLeft: 24,
              paddingRight: 24,
            },
          }}
          animationMode="flyTo"
          animationDuration={1500}
        />
        {circleGeoJSON && (
          <ShapeSource id="radius-circle" shape={circleGeoJSON}>
            <FillLayer
              id="radius-fill"
              style={{
                fillColor: COLORS.primary,
                fillOpacity: 0.12,
              }}
            />
            <LineLayer
              id="radius-border"
              style={{
                lineColor: COLORS.primary,
                lineWidth: 2,
                lineOpacity: 0.6,
              }}
            />
          </ShapeSource>
        )}
        {children}
      </RNMapView>
    );
  },
);

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  fallback: {
    flex: 1,
    backgroundColor: COLORS.mapLand,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  fallbackEmoji: {
    fontSize: EMOJI_SIZES.hero,
  },
  fallbackTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  fallbackText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  fallbackCoords: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginTop: SPACING.sm,
  },
});
