import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const clientDir = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(clientDir, "public");
const distDir = path.join(clientDir, "dist");

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function readPngInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.ok(buf.length >= 24, `${filePath} must be at least 24 bytes`);
  assert.ok(
    buf.subarray(0, 8).equals(PNG_SIGNATURE),
    `${filePath} must have valid PNG signature`,
  );
  assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
    colorType: buf[25],
  };
}

describe("PWA icon assets", () => {
  const expected = [
    ["pwa-192x192.png", 192, 192, true],
    ["pwa-512x512.png", 512, 512, true],
    ["pwa-maskable-512x512.png", 512, 512, true],
    ["apple-touch-icon.png", 180, 180, true],
    ["favicon-48x48.png", 48, 48, false],
    ["favicon-32x32.png", 32, 32, false],
    ["favicon-16x16.png", 16, 16, false],
  ];

  for (const [file, width, height, expectOpaqueRgb] of expected) {
    it(`${file} is a valid ${width}x${height} PNG`, () => {
      const info = readPngInfo(path.join(publicDir, file));
      assert.equal(info.width, width);
      assert.equal(info.height, height);
      if (expectOpaqueRgb) {
        assert.equal(info.colorType, 2, `${file} should be opaque RGB (no alpha)`);
      }
    });
  }

  it("favicon.ico contains valid 16x16, 32x32, and 48x48 entries", () => {
    const buf = fs.readFileSync(path.join(publicDir, "favicon.ico"));
    assert.equal(buf.readUInt16LE(0), 0);
    assert.equal(buf.readUInt16LE(2), 1);
    const count = buf.readUInt16LE(4);
    assert.equal(count, 3);
    const sizes = [];
    for (let i = 0; i < count; i++) {
      const offset = 6 + i * 16;
      sizes.push(`${buf[offset]}x${buf[offset + 1]}`);
    }
    assert.deepEqual(sizes, ["16x16", "32x32", "48x48"]);
  });

  it("old Vite default favicon.svg is removed", () => {
    assert.equal(fs.existsSync(path.join(publicDir, "favicon.svg")), false);
  });
});

describe("PWA manifest and service worker invariants", () => {
  it("manifest separates standard and maskable icons and keeps /dashboard start_url", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.webmanifest"), "utf8"),
    );
    assert.equal(manifest.start_url, "/dashboard");
    assert.equal(manifest.id, "/dashboard");
    assert.equal(manifest.scope, "/");
    assert.equal(manifest.display, "standalone");

    const anyIcons = manifest.icons.filter((i) => i.purpose === "any");
    const maskableIcons = manifest.icons.filter((i) => i.purpose === "maskable");
    assert.equal(anyIcons.length, 2);
    assert.equal(maskableIcons.length, 1);
    assert.ok(
      !anyIcons.some((a) => a.src === maskableIcons[0].src),
      "maskable icon must use a distinct asset",
    );
  });

  it("sw.js NavigationRoute denylist excludes /api and static file paths", () => {
    const sw = fs.readFileSync(path.join(distDir, "sw.js"), "utf8");
    const denylistMatch = sw.match(/denylist:\[([\s\S]*?)\]\}/);
    assert.ok(denylistMatch, "NavigationRoute must define a denylist");

    const regexTokens =
      denylistMatch[1].match(/\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/[a-z]*/g) ??
      [];
    assert.ok(regexTokens.length >= 2, "Expected at least two denylist regexes");

    const patterns = regexTokens.map((raw) => {
      const lastSlash = raw.lastIndexOf("/");
      return new RegExp(raw.slice(1, lastSlash), raw.slice(lastSlash + 1));
    });

    for (const blocked of [
      "/api",
      "/api/health",
      "/api/auth/me",
      "/api/payments",
      "/api/receipts/69d0e0000000000000000603/preview",
      "/manifest.webmanifest",
      "/pwa-192x192.png",
      "/favicon.ico",
    ]) {
      assert.ok(
        patterns.some((re) => re.test(blocked)),
        `Expected denylist to block ${blocked}`,
      );
    }

    for (const allowed of [
      "/",
      "/login",
      "/dashboard",
      "/payments",
      "/receipts",
      "/construction",
      "/settings",
    ]) {
      assert.equal(
        patterns.some((re) => re.test(allowed)),
        false,
        `Expected denylist to allow SPA route ${allowed}`,
      );
    }
  });

  it("sw.js does not cache private API or Cloudinary traffic and avoids duplicate precache", () => {
    const sw = fs.readFileSync(path.join(distDir, "sw.js"), "utf8");
    const swWithoutDenylist = sw.replace(/denylist:\[[\s\S]*?\]\}/, "}");
    assert.equal(/cloudinary/i.test(swWithoutDenylist), false);
    assert.equal(/\/api(?:\/|$)/.test(swWithoutDenylist), false);
    assert.equal(fs.existsSync(path.join(distDir, "registerSW.js")), false);

    // Ensure no duplicate URL entries in precacheAndRoute list
    const precacheMatch = sw.match(/precacheAndRoute\(\[([\s\S]*?)\],\s*\{\}\)/);
    assert.ok(precacheMatch, "Expected precacheAndRoute array");
    const urls = [...precacheMatch[1].matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);
    const unique = new Set(urls);
    assert.equal(
      urls.length,
      unique.size,
      `Found duplicate precache URLs: ${urls.filter((u, i) => urls.indexOf(u) !== i).join(", ")}`,
    );
  });

  it("sw.js Google Fonts origin checks reject spoofed origins", () => {
    const sw = fs.readFileSync(path.join(distDir, "sw.js"), "utf8");
    assert.ok(sw.includes('"https://fonts.googleapis.com"===s.origin'));
    assert.ok(sw.includes('"https://fonts.gstatic.com"===s.origin'));
  });
});
