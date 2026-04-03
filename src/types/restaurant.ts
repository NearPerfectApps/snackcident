export interface Restaurant {
  _id: string;
  placeId: string;
  name: string;
  location: {
    lat: number;
    lng: number;
  };
  address: string;
  rating?: number;
  priceLevel?: number;
  cuisineType: string;
  photoReference?: string;
  photoUrl?: string;
}

export interface GooglePlacesResult {
  id: string;
  displayName: { text: string; languageCode: string };
  location: { latitude: number; longitude: number };
  formattedAddress: string;
  rating?: number;
  priceLevel?: string;
  photos?: Array<{ name: string }>;
  primaryType?: string;
}

export interface GooglePlacesResponse {
  places: GooglePlacesResult[];
}
