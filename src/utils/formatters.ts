/**
 * Format a price level number (0-4) to dollar signs.
 */
export function formatPriceLevel(level: number | undefined): string {
  if (level === undefined || level === null) return "";
  const symbols = ["Free", "$", "$$", "$$$", "$$$$"];
  return symbols[level] ?? "";
}

/**
 * Format a rating number to a display string with star.
 */
export function formatRating(rating: number | undefined): string {
  if (rating === undefined || rating === null) return "N/A";
  return `${rating.toFixed(1)}`;
}

/**
 * Truncate a string to a max length with ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "\u2026";
}
