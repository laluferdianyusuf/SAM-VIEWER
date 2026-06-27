import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isOriginAllowed,
  sanitizeJsonFilename,
  sanitizeDrivePath,
  isAllowedVideoUrl,
} from "../src/utils/security";

describe("security utils", () => {
  it("allows missing origin (same-origin / server requests)", () => {
    assert.equal(isOriginAllowed(undefined), true);
    assert.equal(isOriginAllowed(""), true);
  });

  it("allows configured origins", () => {
    process.env.ALLOWED_ORIGINS = "https://app.example.com";
    assert.equal(isOriginAllowed("https://app.example.com"), true);
    assert.equal(isOriginAllowed("https://evil.example.com"), false);
    delete process.env.ALLOWED_ORIGINS;
  });

  it("sanitizes json filenames", () => {
    assert.equal(sanitizeJsonFilename("valid-file.json"), "valid-file.json");
    assert.equal(sanitizeJsonFilename("../etc/passwd.json"), "passwd.json");
    assert.equal(sanitizeJsonFilename("bad.txt"), null);
    assert.equal(sanitizeJsonFilename(null), null);
  });

  it("blocks metadata host in video URLs", () => {
    const device = { deviceIP: "192.168.1.10", cameraIP: "192.168.1.11" };
    assert.equal(
      isAllowedVideoUrl("http://169.254.169.254/latest/meta-data", device),
      false
    );
    assert.equal(
      isAllowedVideoUrl("http://192.168.1.10/video.mp4", device),
      true
    );
  });

  it("sanitizes drive paths on Windows", () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, "platform", { value: "win32" });
    assert.equal(sanitizeDrivePath("D:\\"), "D:\\");
    assert.equal(sanitizeDrivePath("../../../"), "C:\\");
    Object.defineProperty(process, "platform", { value: originalPlatform });
  });
});
