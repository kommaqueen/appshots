import { describe, expect, it } from "vitest";
import { devices, exportSizes } from "./constants";

describe("devices", () => {
  it("tags every device with a kind", () => {
    for (const device of devices) {
      expect(["phone", "tablet", "desktop"]).toContain(device.kind);
    }
  });

  it("includes exactly one desktop device with a landscape aspect ratio", () => {
    const desktopDevices = devices.filter((device) => device.kind === "desktop");

    expect(desktopDevices).toHaveLength(1);
    expect(desktopDevices[0].width).toBeGreaterThan(desktopDevices[0].height);
  });
});

describe("exportSizes", () => {
  it("tags every export size with a category", () => {
    for (const size of exportSizes) {
      expect(["mobile", "desktop"]).toContain(size.category);
    }
  });

  it("matches Apple's exact Mac App Store screenshot dimensions at 16:10", () => {
    const desktopSizes = exportSizes.filter((size) => size.category === "desktop");
    const appleSizes = [
      { width: 2880, height: 1800 },
      { width: 2560, height: 1600 },
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
    ];

    expect(desktopSizes).toHaveLength(appleSizes.length);
    for (const size of appleSizes) {
      expect(desktopSizes).toContainEqual(
        expect.objectContaining({ width: size.width, height: size.height }),
      );
    }
    for (const size of desktopSizes) {
      expect(size.width / size.height).toBeCloseTo(16 / 10, 5);
    }
  });
});
