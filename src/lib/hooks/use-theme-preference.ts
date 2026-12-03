import { useSyncExternalStore } from "react";

import {
  getThemePalette,
  getThemePreference,
  setThemePalette,
  setThemePreference,
  subscribeToThemePalette,
  subscribeToThemePreference,
  type ThemePalette,
  type ThemePreference,
} from "@/lib/theme";

export function useThemePreference() {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribeToThemePreference,
    getThemePreference,
    () => "system",
  );

  return [preference, setThemePreference] as const;
}

export function useThemePalette() {
  const palette = useSyncExternalStore<ThemePalette>(subscribeToThemePalette, getThemePalette, () => "pastel");

  return [palette, setThemePalette] as const;
}
