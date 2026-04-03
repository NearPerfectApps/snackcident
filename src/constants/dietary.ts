export interface DietaryOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export const DIETARY_OPTIONS: DietaryOption[] = [
  {
    id: "vegetarian",
    label: "Vegetarian",
    emoji: "\ud83e\udd66",
    description: "No meat or fish",
  },
  {
    id: "vegan",
    label: "Vegan",
    emoji: "\ud83c\udf31",
    description: "No animal products",
  },
  {
    id: "gluten_free",
    label: "Gluten Free",
    emoji: "\ud83c\udf3e",
    description: "No gluten-containing grains",
  },
  {
    id: "dairy_free",
    label: "Dairy Free",
    emoji: "\ud83e\udd5b",
    description: "No milk or dairy products",
  },
  {
    id: "nut_free",
    label: "Nut Free",
    emoji: "\ud83e\udd5c",
    description: "No tree nuts or peanuts",
  },
  {
    id: "halal",
    label: "Halal",
    emoji: "\ud83c\udf19",
    description: "Halal-certified options",
  },
  {
    id: "kosher",
    label: "Kosher",
    emoji: "\u2721\ufe0f",
    description: "Kosher-certified options",
  },
  {
    id: "pescatarian",
    label: "Pescatarian",
    emoji: "\ud83d\udc1f",
    description: "Fish but no meat",
  },
  {
    id: "keto",
    label: "Keto",
    emoji: "\ud83e\udd53",
    description: "Low carb, high fat",
  },
  {
    id: "low_sodium",
    label: "Low Sodium",
    emoji: "\ud83e\uddc2",
    description: "Reduced salt options",
  },
] as const;

export const DIETARY_IDS = DIETARY_OPTIONS.map((d) => d.id);
