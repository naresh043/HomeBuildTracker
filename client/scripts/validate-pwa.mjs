import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "../dist");
const requireMaskable = process.argv.includes("--require-maskable");

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function readPngDimensions(filePath) {
  const buffer = fs.readFileSync(filePath);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Invalid PNG signature");
  }
  const chunkType = buffer.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    throw new Error(`Expected IHDR chunk, found ${chunkType}`);
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    bytes: buffer.length,
  };
}

function validateManifest() {
  const manifestPath = path.join(distDir, "manifest.webmanifest");
  if (!fs.existsSync(manifestPath)) {
    fail("dist/manifest.webmanifest is missing");
    return;
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (error) {
    fail(`dist/manifest.webmanifest is invalid JSON: ${error.message}`);
    return;
  }

  for (const field of [
    "name",
    "short_name",
    "description",
    "start_url",
    "scope",
    "display",
    "theme_color",
    "background_color",
  ]) {
    if (typeof manifest[field] !== "string" || !manifest[field].trim()) {
      fail(`Manifest missing required string field: ${field}`);
    }
  }

  if (manifest.start_url !== "/dashboard") {
    fail(`Expected start_url "/dashboard", got ${JSON.stringify(manifest.start_url)}`);
  }
  if (manifest.scope !== "/") {
    fail(`Expected scope "/", got ${JSON.stringify(manifest.scope)}`);
  }
  if (manifest.display !== "standalone") {
    fail(`Expected display "standalone", got ${JSON.stringify(manifest.display)}`);
  }

  if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    fail("Manifest declares no icons");
    return;
  }

  const seenAnySrc = new Set();
  let has192 = false;
  let has512 = false;
  let hasDedicatedMaskable = false;

  for (const icon of manifest.icons) {
    if (!icon || typeof icon.src !== "string") {
      fail("Manifest icon entry missing valid src");
      continue;
    }

    const rel = icon.src.replace(/^\/+/, "");
    const iconFile = path.join(distDir, rel);
    if (!fs.existsSync(iconFile)) {
      fail(`Manifest icon file missing in dist/: ${icon.src}`);
      continue;
    }

    if (icon.type === "image/png" || rel.endsWith(".png")) {
      try {
        const dims = readPngDimensions(iconFile);
        if (typeof icon.sizes === "string") {
          const [expW, expH] = icon.sizes.split("x").map(Number);
          if (dims.width !== expW || dims.height !== expH) {
            fail(
              `Icon ${icon.src} declared ${icon.sizes} but actual PNG is ${dims.width}x${dims.height}`,
            );
          }
        }
        if (dims.width === 192 && dims.height === 192) has192 = true;
        if (dims.width === 512 && dims.height === 512) has512 = true;
      } catch (error) {
        fail(`Icon ${icon.src} is not a valid PNG: ${error.message}`);
      }
    }

    const purposes =
      typeof icon.purpose === "string"
        ? icon.purpose.split(/\s+/).filter(Boolean)
        : ["any"];

    if (purposes.includes("any")) {
      seenAnySrc.add(icon.src);
    }
    if (purposes.includes("maskable")) {
      if (purposes.includes("any") || seenAnySrc.has(icon.src)) {
        fail(
          `Maskable icon ${icon.src} must be a dedicated asset (do not reuse an "any" icon as maskable)`,
        );
      } else {
        hasDedicatedMaskable = true;
      }
    }
  }

  if (!has192) fail("Manifest is missing a valid 192x192 PNG icon");
  if (!has512) fail("Manifest is missing a valid 512x512 PNG icon");
  if (!hasDedicatedMaskable) {
    const msg =
      "Manifest does not yet declare a dedicated 512x512 maskable icon (pending icon generation).";
    if (requireMaskable) {
      fail(msg);
    } else {
      warn(msg);
    }
  }

  console.log(
    `[validate-pwa] Manifest OK: name="${manifest.name}", start_url="${manifest.start_url}", icons=${manifest.icons.length}, dedicatedMaskable=${hasDedicatedMaskable}`,
  );
}

function validateServiceWorker() {
  const swPath = path.join(distDir, "sw.js");
  if (!fs.existsSync(swPath)) {
    fail("dist/sw.js is missing");
    return;
  }

  const sw = fs.readFileSync(swPath, "utf8");

  if (!sw.includes("cleanupOutdatedCaches")) {
    fail("dist/sw.js does not invoke cleanupOutdatedCaches()");
  }

  // Strip the standard Workbox prompt-mode message listener before checking
  // for unconditional skipWaiting() calls.
  const swWithoutSkipWaitingListener = sw.replace(
    /addEventListener\s*\(\s*["']message["'][\s\S]{0,160}SKIP_WAITING[\s\S]{0,80}skipWaiting\s*\(\s*\)\s*\}\s*\)/,
    "",
  );
  if (/\bskipWaiting\s*\(\s*\)/.test(swWithoutSkipWaitingListener)) {
    fail(
      "dist/sw.js calls skipWaiting() outside the SKIP_WAITING message listener (expected prompt update lifecycle)",
    );
  }
  if (!/SKIP_WAITING/.test(sw)) {
    fail("dist/sw.js is missing the SKIP_WAITING message handler required for prompt updates");
  }
  if (/\bclientsClaim\s*\(\s*\)/.test(sw)) {
    fail("dist/sw.js calls clientsClaim() unexpectedly (expected prompt update lifecycle)");
  }

  const denylistMatch = sw.match(/denylist\s*:\s*\[([\s\S]*?)\]\s*\}/);
  if (!denylistMatch) {
    fail("dist/sw.js NavigationRoute does not configure a denylist");
  } else if (!denylistMatch[1].includes("\\/api")) {
    fail("dist/sw.js NavigationRoute denylist does not exclude /api routes");
  }

  const swWithoutDenylist = sw.replace(/denylist\s*:\s*\[[\s\S]*?\]\s*\}/, "}");
  if (/cloudinary/i.test(swWithoutDenylist)) {
    fail("dist/sw.js unexpectedly references cloudinary");
  }

  if (/\/api(?:\/|$)/.test(swWithoutDenylist) || /\\\/api/.test(swWithoutDenylist)) {
    fail("dist/sw.js unexpectedly references /api outside NavigationRoute denylist");
  }

  // Verify the only registerRoute() calls beyond NavigationRoute are exact Google Fonts origins
  const nonNavRoutes = swWithoutDenylist
    .split("registerRoute(")
    .slice(1)
    .filter((chunk) => !chunk.startsWith("new "));
  for (const chunk of nonNavRoutes) {
    const isGoogleFonts =
      chunk.includes('"https://fonts.googleapis.com"') ||
      chunk.includes('"https://fonts.gstatic.com"');
    if (!isGoogleFonts) {
      fail(`dist/sw.js contains unexpected runtimeCaching route: ${chunk.slice(0, 80)}`);
    }
  }

  const registerSwPath = path.join(distDir, "registerSW.js");
  if (fs.existsSync(registerSwPath)) {
    fail(
      "dist/registerSW.js exists unexpectedly (injectRegister: false should prevent duplicate registration)",
    );
  }

  console.log(
    `[validate-pwa] Service worker OK: size=${Buffer.byteLength(sw, "utf8")} bytes, prompt-mode, API denylist verified, no Cloudinary caching`,
  );
}

function validateIndexHtml() {
  const htmlPath = path.join(distDir, "index.html");
  if (!fs.existsSync(htmlPath)) {
    fail("dist/index.html is missing");
    return;
  }

  const html = fs.readFileSync(htmlPath, "utf8");

  if (!html.includes('rel="manifest"')) {
    fail('dist/index.html does not link rel="manifest"');
  }

  if (!html.includes('name="theme-color"')) {
    fail('dist/index.html does not define meta name="theme-color"');
  }

  const localIconMatches = [
    ...html.matchAll(/<link[^>]+rel="(?:icon|apple-touch-icon|shortcut icon)"[^>]+href="([^"]+)"/gi),
  ];

  if (localIconMatches.length === 0) {
    fail("dist/index.html defines no icon <link> elements");
  }

  for (const match of localIconMatches) {
    const href = match[1];
    if (href.startsWith("/") && !href.startsWith("//")) {
      const target = path.join(distDir, href.replace(/^\/+/, ""));
      if (!fs.existsSync(target)) {
        fail(`dist/index.html references missing icon asset: ${href}`);
      }
    }
  }

  console.log(
    `[validate-pwa] index.html OK: manifest link, theme-color, and ${localIconMatches.length} icon link(s) verified`,
  );
}

validateManifest();
validateServiceWorker();
validateIndexHtml();

for (const w of warnings) {
  console.warn(`[validate-pwa] WARNING: ${w}`);
}

if (errors.length > 0) {
  for (const e of errors) {
    console.error(`[validate-pwa] ERROR: ${e}`);
  }
  process.exit(1);
}

console.log("[validate-pwa] All required PWA build assertions passed.");
