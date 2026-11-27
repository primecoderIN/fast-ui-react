export type TextDirection = "ltr" | "rtl";

export type ThemeMode = "light" | "dark";

/** What an app asks for: a theme, or `"system"` to follow the operating system's light or dark setting. */
export type ThemePreference = ThemeMode | "system";
