import { describe, expect, test } from "vite-plus/test";
import en from "../locales/en/translations.json";
import fr from "../locales/fr/translations.json";
import { joinKeywords } from "./metaKeywords";

describe("joinKeywords", () => {
  test("joins an array with commas", () => {
    expect(joinKeywords(["a", "b"])).toBe("a, b");
  });

  test("passes a plain string through", () => {
    expect(joinKeywords("a, b")).toBe("a, b");
  });

  test("returns an empty string for anything else", () => {
    expect(joinKeywords(undefined)).toBe("");
    expect(joinKeywords({})).toBe("");
  });
});

describe("MetaKeywords translations", () => {
  test.each([
    ["en", en],
    ["fr", fr],
  ])("%s is an array of strings", (_locale, translations) => {
    expect(Array.isArray(translations.MetaKeywords)).toBe(true);
  });
});
