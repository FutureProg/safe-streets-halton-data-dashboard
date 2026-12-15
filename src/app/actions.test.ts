import { beforeEach, describe, expect, test, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  getFlag: vi.fn(),
  listIntersections: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/flags/flags.server", () => ({ getFlag: mocks.getFlag }));
vi.mock("@/db/intersectionList", () => ({
  listIntersections: mocks.listIntersections,
}));
vi.mock("@/db/cases", () => ({ findByCaseNo: vi.fn() }));
vi.mock("@/db/incidentSearch", () => ({ findIncidents: vi.fn() }));

import { searchIntersections } from "./actions";

const sample = [
  {
    intersectionId: "1",
    label: "Walkers Line & Dundas St",
    town: "Burlington",
    roadTier: "arterial",
    latitude: 43.4,
    longitude: -79.8,
  },
];

describe("searchIntersections", () => {
  beforeEach(() => {
    mocks.getFlag.mockReset();
    mocks.listIntersections.mockReset().mockResolvedValue(sample);
  });

  test("with the flag off, responds as not found and never reads the database", async () => {
    mocks.getFlag.mockResolvedValue(false);
    await expect(searchIntersections({})).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
    expect(mocks.getFlag).toHaveBeenCalledWith(
      "SSHD-3-intersection-mode",
      false,
    );
    expect(mocks.listIntersections).not.toHaveBeenCalled();
  });

  test("with the flag on, returns the intersections", async () => {
    mocks.getFlag.mockResolvedValue(true);
    expect(await searchIntersections({})).toEqual({ data: sample });
  });

  test("still rejects bad input with the flag off", async () => {
    mocks.getFlag.mockResolvedValue(false);
    await expect(searchIntersections({ town: "x" })).rejects.toThrow();
  });
});
