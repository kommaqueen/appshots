import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEVICE_SHADOW,
  createDeviceInstance,
  ensureDeviceInstances,
} from "./device-instances";

describe("createDeviceInstance", () => {
  it("fills in the default device settings for a new instance", () => {
    const device = createDeviceInstance();

    expect(device.screenshotSrc).toBeNull();
    expect(device.x).toBe(50);
    expect(device.y).toBe(30);
    expect(device.scale).toBe(85);
    expect(device.rotation).toBe(0);
    expect(device.style).toBe("flat");
    expect(device.rotateY).toBe(-15);
    expect(device.rotateX).toBe(5);
    expect(device.shadow).toEqual(DEFAULT_DEVICE_SHADOW);
    expect(device.titleBarVisible).toBe(true);
  });

  it("resolves sensible defaults for the desktop macOS window device", () => {
    const device = createDeviceInstance({ deviceId: "macos-window" });

    expect(device.deviceId).toBe("macos-window");
    expect(device.colorId).toBe("light");
    expect(device.screenshotSrc).toBeNull();
    expect(device.titleBarVisible).toBe(true);
  });

  it("allows the title bar to be hidden", () => {
    const device = createDeviceInstance({
      deviceId: "macos-window",
      titleBarVisible: false,
    });

    expect(device.titleBarVisible).toBe(false);
  });
});

describe("ensureDeviceInstances", () => {
  it("migrates legacy single-device screenshot fields into a device instance", () => {
    const { devices, activeDeviceId } = ensureDeviceInstances(
      {
        screenshotSrc: "data:image/png;base64,legacy",
        deviceScale: 72,
        deviceOffsetY: 42,
        deviceRotation: 12,
        deviceStyle: "3d",
        device3dRotateY: -22,
        device3dRotateX: 8,
        deviceShadow: {
          enabled: true,
          color: "#123456",
          blur: 24,
          offsetX: 3,
          offsetY: 9,
        },
      },
      "iphone-15-pro-max",
      "natural",
    );

    expect(devices).toHaveLength(1);
    expect(devices[0]).toMatchObject({
      deviceId: "iphone-15-pro-max",
      colorId: "natural",
      screenshotSrc: "data:image/png;base64,legacy",
      scale: 72,
      y: 42,
      rotation: 12,
      style: "3d",
      rotateY: -22,
      rotateX: 8,
      shadow: {
        enabled: true,
        color: "#123456",
        blur: 24,
        offsetX: 3,
        offsetY: 9,
      },
    });
    expect(activeDeviceId).toBe(devices[0].id);
  });

  it("preserves valid device arrays and falls back active selection safely", () => {
    const { devices, activeDeviceId } = ensureDeviceInstances({
      devices: [
        {
          id: "device-a",
          deviceId: "iphone-15-pro-max",
          colorId: "white",
          x: 20,
          y: 25,
        },
        {
          id: "device-b",
          deviceId: "macos-window",
          colorId: "dark",
          x: 70,
          y: 28,
          titleBarVisible: false,
        },
      ],
      activeDeviceId: "missing-device",
    });

    expect(devices).toHaveLength(2);
    expect(devices[0]).toMatchObject({
      id: "device-a",
      deviceId: "iphone-15-pro-max",
      colorId: "white",
      x: 20,
      y: 25,
    });
    expect(devices[1]).toMatchObject({
      id: "device-b",
      deviceId: "macos-window",
      colorId: "dark",
      x: 70,
      y: 28,
      titleBarVisible: false,
    });
    expect(activeDeviceId).toBe("device-a");
  });

  it("preserves an explicitly empty device array instead of reinjecting a default", () => {
    const { devices, activeDeviceId } = ensureDeviceInstances({
      devices: [],
      activeDeviceId: "missing-device",
    });

    expect(devices).toHaveLength(0);
    expect(activeDeviceId).toBe("");
  });
});
