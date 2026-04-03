export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  northEast: Coordinates;
  southWest: Coordinates;
}

export interface LocationState {
  coordinates: Coordinates | null;
  loading: boolean;
  error: string | null;
}

export interface GeocodingSuggestion {
  id: string;
  primaryText: string;
  secondaryText: string;
  coordinates: Coordinates;
  placeName: string;
}
