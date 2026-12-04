import { beforeEach, describe, expect, test, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ getFlag: vi.fn() }));

vi.mock("@/lib/flags/flags.server", () => ({ getFlag: mocks.getFlag }));
vi.mock("../_views/HomePage", () => ({ default: () => null }));

import Page from "./page";

describe("Page", () => {
  beforeEach(() => mocks.getFlag.mockReset());

  test("passes intersection mode off when the flag is off", async () => {
    mocks.getFlag.mockResolvedValue(false);
    const element = await Page();
    expect(element.props.intersectionModeEnabled).toBe(false);
  });

  test("passes intersection mode on when the flag is on", async () => {
    mocks.getFlag.mockResolvedValue(true);
    const element = await Page();
    expect(element.props.intersectionModeEnabled).toBe(true);
    expect(mocks.getFlag).toHaveBeenCalledWith(
      "SSHD-3-intersection-mode",
      false,
    );
  });
});
