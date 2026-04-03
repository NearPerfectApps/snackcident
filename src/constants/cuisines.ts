export interface CuisineOption {
  id: string;
  label: string;
  emoji: string;
  googlePlacesType?: string;
}

export const CUISINES: CuisineOption[] = [
  { id: "italian", label: "Italian", emoji: "\ud83c\udf55", googlePlacesType: "italian_restaurant" },
  { id: "japanese", label: "Japanese", emoji: "\ud83c\udf63", googlePlacesType: "japanese_restaurant" },
  { id: "mexican", label: "Mexican", emoji: "\ud83c\udf2e", googlePlacesType: "mexican_restaurant" },
  { id: "thai", label: "Thai", emoji: "\ud83c\udf5c", googlePlacesType: "thai_restaurant" },
  { id: "indian", label: "Indian", emoji: "\ud83c\udf5b", googlePlacesType: "indian_restaurant" },
  { id: "chinese", label: "Chinese", emoji: "\ud83e\udd61", googlePlacesType: "chinese_restaurant" },
  { id: "korean", label: "Korean", emoji: "\ud83c\udf71", googlePlacesType: "korean_restaurant" },
  { id: "american", label: "American", emoji: "\ud83c\udf54", googlePlacesType: "american_restaurant" },
  { id: "french", label: "French", emoji: "\ud83e\udd50", googlePlacesType: "french_restaurant" },
  { id: "mediterranean", label: "Mediterranean", emoji: "\ud83e\udd59", googlePlacesType: "mediterranean_restaurant" },
  { id: "vietnamese", label: "Vietnamese", emoji: "\ud83c\udf72", googlePlacesType: "vietnamese_restaurant" },
  { id: "brazilian", label: "Brazilian", emoji: "\ud83e\udd69", googlePlacesType: "brazilian_restaurant" },
  { id: "greek", label: "Greek", emoji: "\ud83e\udd57", googlePlacesType: "greek_restaurant" },
  { id: "turkish", label: "Turkish", emoji: "\ud83e\udd6b", googlePlacesType: "turkish_restaurant" },
  { id: "spanish", label: "Spanish", emoji: "\ud83e\udd58", googlePlacesType: "spanish_restaurant" },
  { id: "lebanese", label: "Lebanese", emoji: "\ud83e\uddc6", googlePlacesType: "lebanese_restaurant" },
{ id: "pizza", label: "Pizza", emoji: "\ud83c\udf55", googlePlacesType: "pizza_restaurant" },
  { id: "burger", label: "Burgers", emoji: "\ud83c\udf54", googlePlacesType: "hamburger_restaurant" },
  { id: "ramen", label: "Ramen", emoji: "\ud83c\udf5c", googlePlacesType: "ramen_restaurant" },
  { id: "seafood", label: "Seafood", emoji: "\ud83e\udd90", googlePlacesType: "seafood_restaurant" },
  { id: "bbq", label: "BBQ", emoji: "\ud83c\udf56", googlePlacesType: "barbecue_restaurant" },
  { id: "vegan", label: "Vegan", emoji: "\ud83e\udd66", googlePlacesType: "vegan_restaurant" },
  { id: "vegetarian", label: "Vegetarian", emoji: "\ud83e\udd57", googlePlacesType: "vegetarian_restaurant" },
  { id: "cafe", label: "Caf\u00e9", emoji: "\u2615", googlePlacesType: "cafe" },
  { id: "brunch", label: "Brunch", emoji: "\ud83e\udd5e", googlePlacesType: "brunch_restaurant" },
] as const;

export const CUISINE_IDS = CUISINES.map((c) => c.id);
