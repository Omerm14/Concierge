"use client";

import type { Language } from "@/lib/guests/types";
import type { WeddingProfile } from "@/lib/wedding/types";
import { RSVP_STRINGS } from "@/lib/i18n/rsvp-strings";

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  he: "he-IL",
  en: "en-US",
  ru: "ru-RU",
  ar: "ar-EG",
};

function formatWeddingDate(iso: string, language: Language): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat(LOCALE_BY_LANGUAGE[language], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// Couple-branded header for the guest RSVP page. Deliberately carries no
// vendor ("Concierge") branding — only the couple's own display info.
export function RsvpBrandHeader({
  wedding,
  language,
}: {
  wedding: WeddingProfile;
  language: Language;
}) {
  const strings = RSVP_STRINGS[language];
  const venue = [wedding.venueName, wedding.venueCity].filter(Boolean).join(", ");
  const accentColor = wedding.brand?.accentColor;

  return (
    <div
      data-testid="rsvp-header"
      className="border-b-4 pb-4"
      style={accentColor ? { borderColor: accentColor } : undefined}
    >
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
        {wedding.coupleDisplayName}
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
        {formatWeddingDate(wedding.weddingDate, language)}
        {venue ? ` · ${venue}` : ""}
      </p>
      <p className="mt-3 text-lg font-medium text-black dark:text-zinc-50">{strings.heading}</p>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{strings.subheading}</p>
    </div>
  );
}
