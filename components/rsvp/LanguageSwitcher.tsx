"use client";

import type { Language } from "@/lib/guests/types";
import { LANGUAGE_NATIVE_NAMES, RSVP_STRINGS } from "@/lib/i18n/rsvp-strings";

const LANGUAGES: Language[] = ["he", "en", "ru", "ar"];

export function LanguageSwitcher({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {RSVP_STRINGS[language].languageHeading}
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        {LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            data-testid={`language-${code}`}
            aria-pressed={code === language}
            onClick={() => onChange(code)}
            className={`rounded-full border px-3 py-1 text-sm ${
              code === language
                ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                : "border-zinc-300 text-black dark:border-zinc-600 dark:text-zinc-50"
            }`}
          >
            {LANGUAGE_NATIVE_NAMES[code]}
          </button>
        ))}
      </div>
    </div>
  );
}
