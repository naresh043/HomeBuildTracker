const PREFERENCES_KEY = "hbt_ui_preferences";

export interface UiPreferences {
  smoothScrolling: boolean;
  compactAnimations: boolean;
  sidebarCollapsed: boolean;
}

const DEFAULT_PREFERENCES: UiPreferences = {
  smoothScrolling: true,
  compactAnimations: false,
  sidebarCollapsed: false,
};

export function loadUiPreferences(): UiPreferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UiPreferences>;
    return {
      smoothScrolling:
        typeof parsed.smoothScrolling === "boolean"
          ? parsed.smoothScrolling
          : DEFAULT_PREFERENCES.smoothScrolling,
      compactAnimations:
        typeof parsed.compactAnimations === "boolean"
          ? parsed.compactAnimations
          : DEFAULT_PREFERENCES.compactAnimations,
      sidebarCollapsed:
        typeof parsed.sidebarCollapsed === "boolean"
          ? parsed.sidebarCollapsed
          : DEFAULT_PREFERENCES.sidebarCollapsed,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveUiPreferences(next: UiPreferences): void {
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("hbt-preferences-changed", { detail: next }));
  } catch {
    // Ignore storage write errors in restricted contexts.
  }
}
