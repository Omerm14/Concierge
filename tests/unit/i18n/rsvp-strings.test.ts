import { describe, expect, it } from "vitest";
import { LANGUAGE_NATIVE_NAMES, RSVP_STRINGS, isRtlLanguage } from "@/lib/i18n/rsvp-strings";

describe("RSVP_STRINGS", () => {
  it("defines all four CON-2 languages with an identical key set", () => {
    const languages = Object.keys(RSVP_STRINGS) as (keyof typeof RSVP_STRINGS)[];
    expect(languages.sort()).toEqual(["ar", "en", "he", "ru"]);

    const [firstKey, ...rest] = languages;
    const referenceKeys = Object.keys(RSVP_STRINGS[firstKey]).sort();
    for (const language of rest) {
      expect(Object.keys(RSVP_STRINGS[language]).sort()).toEqual(referenceKeys);
    }
  });

  it("every dietaryLabels map covers the same tags across languages", () => {
    const languages = Object.keys(RSVP_STRINGS) as (keyof typeof RSVP_STRINGS)[];
    const referenceTags = Object.keys(RSVP_STRINGS[languages[0]].dietaryLabels).sort();

    for (const language of languages) {
      expect(Object.keys(RSVP_STRINGS[language].dietaryLabels).sort()).toEqual(referenceTags);
    }
  });

  it("LANGUAGE_NATIVE_NAMES covers exactly the four supported languages", () => {
    expect(Object.keys(LANGUAGE_NATIVE_NAMES).sort()).toEqual(["ar", "en", "he", "ru"]);
  });
});

describe("isRtlLanguage", () => {
  it("marks Hebrew and Arabic as RTL", () => {
    expect(isRtlLanguage("he")).toBe(true);
    expect(isRtlLanguage("ar")).toBe(true);
  });

  it("marks English and Russian as LTR", () => {
    expect(isRtlLanguage("en")).toBe(false);
    expect(isRtlLanguage("ru")).toBe(false);
  });
});
