export const PWA_MANIFEST_PATH = "/manifest.webmanifest";

export type BeforeInstallPromptEvent = Event & {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt: () => Promise<void>;
};

export type SwLifecycleStatus =
  | "unsupported"
  | "disabled-in-dev"
  | "registering"
  | "registered"
  | "active"
  | "installing"
  | "waiting"
  | "error";

export interface ManifestIconEntry {
  src?: unknown;
  sizes?: unknown;
  type?: unknown;
  purpose?: unknown;
}

export interface ManifestValidationResult {
  valid: boolean;
  issues: string[];
  name?: string;
  shortName?: string;
  startUrl?: string;
  scope?: string;
  display?: string;
  iconCount: number;
  hasMaskable: boolean;
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return mediaStandalone || iosStandalone;
}

export function isIosSafariDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  const isSafari = /Safari/i.test(ua);
  return isSafari && !isOtherIosBrowser;
}

export function buildHealthCheckUrl(apiBaseUrl: string | undefined): string | null {
  if (!apiBaseUrl || typeof apiBaseUrl !== "string") return null;
  const trimmed = apiBaseUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  return `${trimmed}/health`;
}

export function validateManifestPayload(raw: unknown): ManifestValidationResult {
  const issues: string[] = [];

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      valid: false,
      issues: ["Manifest must be a JSON object"],
      iconCount: 0,
      hasMaskable: false,
    };
  }

  const data = raw as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const shortName = typeof data.short_name === "string" ? data.short_name.trim() : "";
  const startUrl = typeof data.start_url === "string" ? data.start_url.trim() : "";
  const scope = typeof data.scope === "string" ? data.scope.trim() : "";
  const display = typeof data.display === "string" ? data.display.trim() : "";

  if (!name) issues.push("Missing name");
  if (!shortName) issues.push("Missing short_name");
  if (!startUrl) issues.push("Missing start_url");
  if (!scope) issues.push("Missing scope");
  if (!display) issues.push("Missing display");

  const icons = Array.isArray(data.icons)
    ? (data.icons as ManifestIconEntry[])
    : [];
  if (icons.length === 0) {
    issues.push("No icons declared");
  }

  const has192 = icons.some(
    (icon) =>
      typeof icon.src === "string" &&
      typeof icon.sizes === "string" &&
      icon.sizes.split(/\s+/).includes("192x192"),
  );
  const has512 = icons.some(
    (icon) =>
      typeof icon.src === "string" &&
      typeof icon.sizes === "string" &&
      icon.sizes.split(/\s+/).includes("512x512"),
  );
  const hasMaskable = icons.some(
    (icon) =>
      typeof icon.src === "string" &&
      typeof icon.purpose === "string" &&
      icon.purpose.split(/\s+/).includes("maskable"),
  );

  if (!has192) issues.push("Missing 192x192 icon");
  if (!has512) issues.push("Missing 512x512 icon");

  return {
    valid: issues.length === 0,
    issues,
    name: name || undefined,
    shortName: shortName || undefined,
    startUrl: startUrl || undefined,
    scope: scope || undefined,
    display: display || undefined,
    iconCount: icons.length,
    hasMaskable,
  };
}
