import { beforeEach, describe, expect, test, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ getFlag: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/flags/flags.server", () => ({ getFlag: mocks.getFlag }));
vi.mock("../_views/HomePage", () => ({ default: () => null }));
vi.mock("../_views/MapModes", () => ({ default: () => null }));
vi.mock("../_views/IntersectionPanel", () => ({ default: () => null }));
vi.mock("../../components/map/IntersectionLayer", () => ({
  default: () => null,
}));

import Page from "./page";

describe("Page", () => {
  beforeEach(() => mocks.getFlag.mockReset());

  test("passes nothing about intersection mode when the flag is off", async () => {
    mocks.getFlag.mockResolvedValue(false);
    const element = await Page();
    expect(element.props.intersectionMode).toBeUndefined();
  });

  test("passes the intersection mode pieces when the flag is on", async () => {
    mocks.getFlag.mockResolvedValue(true);
    const element = await Page();
    expect(Object.keys(element.props.intersectionMode).sort()).toEqual([
      "cardPanel",
      "markers",
      "modeButtons",
      "sheetPanel",
    ]);
    expect(mocks.getFlag).toHaveBeenCalledWith(
      "SSHD-3-intersection-mode",
      false,
    );
  });
});
