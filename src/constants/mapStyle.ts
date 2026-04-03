/**
 * Custom Mapbox style URL.
 * For the scaffold, we use Mapbox Light as a base.
 * Replace with a custom Mapbox Studio style URL for the warm, playful palette.
 *
 * To create the final style:
 * 1. Go to Mapbox Studio
 * 2. Start from "Light" or "Outdoors"
 * 3. Change land color to #FFF3E0 (warm cream)
 * 4. Change water to #B3E5FC (soft blue)
 * 5. Change roads to warm tones
 * 6. Reduce label density
 * 7. Publish and paste URL below
 */
export const MAP_STYLE_URL = "mapbox://styles/mapbox/light-v11";

/**
 * Default camera settings for the map.
 */
export const DEFAULT_CAMERA = {
  zoomLevel: 14,
  animationMode: "flyTo" as const,
  animationDuration: 1500,
};

/**
 * Map padding for UI overlays (search bar at top, FAB at bottom).
 */
export const MAP_PADDING = {
  paddingTop: 120,
  paddingBottom: 200,
  paddingLeft: 24,
  paddingRight: 24,
};
