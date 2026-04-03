import type { Coordinates, BoundingBox } from "../types/location";

const EARTH_RADIUS_KM = 6371;
const EARTH_RADIUS_M = EARTH_RADIUS_KM * 1000;

/**
 * Calculate the distance between two coordinates using the Haversine formula.
 * Returns distance in kilometers.
 */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);

  const sinHalfLat = Math.sin(dLat / 2);
  const sinHalfLng = Math.sin(dLng / 2);

  const h =
    sinHalfLat * sinHalfLat +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      sinHalfLng *
      sinHalfLng;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Format distance for display.
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

/**
 * Create a bounding box around a center point with the given radius in meters.
 */
export function boundingBox(
  center: Coordinates,
  radiusMeters: number
): BoundingBox {
  const radiusKm = radiusMeters / 1000;
  const latDelta = radiusKm / EARTH_RADIUS_KM;
  const lngDelta =
    radiusKm /
    (EARTH_RADIUS_KM * Math.cos(toRadians(center.lat)));

  const latDeg = toDegrees(latDelta);
  const lngDeg = toDegrees(lngDelta);

  return {
    northEast: { lat: center.lat + latDeg, lng: center.lng + lngDeg },
    southWest: { lat: center.lat - latDeg, lng: center.lng - lngDeg },
  };
}

/**
 * Generate a GeoJSON Feature polygon approximating a circle.
 * Uses 64 points for a smooth appearance on the map.
 */
export function makeCircleGeoJSON(
  center: Coordinates,
  radiusMeters: number,
  numPoints = 64
): { type: "Feature"; geometry: { type: "Polygon"; coordinates: number[][][] }; properties: Record<string, never> } {
  const coords: number[][] = [];
  const latRad = toRadians(center.lat);

  for (let i = 0; i <= numPoints; i++) {
    const angle = (i / numPoints) * 2 * Math.PI;
    const dx = radiusMeters * Math.cos(angle);
    const dy = radiusMeters * Math.sin(angle);
    const lat = center.lat + toDegrees(dy / EARTH_RADIUS_M);
    const lng = center.lng + toDegrees(dx / (EARTH_RADIUS_M * Math.cos(latRad)));
    coords.push([lng, lat]);
  }

  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [coords] },
    properties: {},
  };
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}
