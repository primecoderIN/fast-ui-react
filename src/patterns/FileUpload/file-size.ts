/** The units a size is written in, from the smallest: the bytes a file has become when it is divided by 1024 each time. */
const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/**
 * A file's size the way a person reads it: "12 byte", "3.4 kB", "1.2 MB" in the user's language (the unit names
 * come from the browser's Intl, so nothing here needs translating). Units step by 1024. `locale` is a BCP 47 tag;
 * if omitted, the runtime's default locale (the browser's or the server's), not the page's `lang`.
 */
export const formatFileSize = (bytes: number, locale?: string): string => {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[unit] ?? "byte",
    unitDisplay: "narrow",
    // A byte count is whole; the rest keep one decimal, and a round number needs none ("2 MB", not "2.0 MB").
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
};

/**
 * Whether a file matches an `accept` list as the file input writes it: extensions (".png"), exact types
 * ("image/png") and wildcards ("image/*"), separated by commas. An empty list accepts everything.
 */
export const matchesAccept = (file: { name: string; type: string }, accept: string | undefined): boolean => {
  const tokens = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token !== "");
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
};
