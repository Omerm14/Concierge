"use client";

import { useEffect, useRef, useState } from "react";
import type { Dietary, Guest, Language } from "@/lib/guests/types";
import type { WeddingProfile } from "@/lib/wedding/types";
import type { ApplyRsvpResult, RsvpAnswer, RsvpResponse } from "@/lib/rsvp/types";
import { applyRsvpResponse } from "@/lib/rsvp/reducer";
import { detectLanguage } from "@/lib/i18n/detect-language";
import { RSVP_STRINGS, isRtlLanguage } from "@/lib/i18n/rsvp-strings";
import { track } from "@/lib/analytics/track";
import { RsvpBrandHeader } from "./RsvpBrandHeader";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Confirmation } from "./Confirmation";

const DIETARY_TAGS: Dietary[] = [
  "vegetarian",
  "vegan",
  "glatt",
  "gluten-free",
  "kids-meal",
  "allergy",
];

const STATUS_OPTIONS: RsvpAnswer[] = ["yes", "no", "maybe"];

export function RsvpForm({ guest, wedding }: { guest: Guest; wedding: WeddingProfile }) {
  const [language, setLanguage] = useState<Language>(
    () => detectLanguage({ name: guest.fullName, phone: guest.phone }).language,
  );
  const initialLanguageRef = useRef(language);
  const hasStartedRef = useRef(false);

  const [status, setStatus] = useState<RsvpAnswer | undefined>(undefined);
  const [plusOnes, setPlusOnes] = useState(0);
  const [dietary, setDietary] = useState<Dietary[]>(
    guest.dietary.filter((tag) => tag !== "none"),
  );
  const [allergyNote, setAllergyNote] = useState(guest.allergyNote ?? "");
  const [result, setResult] = useState<ApplyRsvpResult | null>(null);

  const strings = RSVP_STRINGS[language];
  const dir = isRtlLanguage(language) ? "rtl" : "ltr";

  useEffect(() => {
    track("rsvp_page_opened", { language: initialLanguageRef.current });
  }, []);

  function buildResponse(): RsvpResponse {
    return {
      rsvpStatus: status ?? "no",
      plusOnes,
      dietary,
      allergyNote: allergyNote.trim() ? allergyNote.trim() : undefined,
      language,
    };
  }

  const preview = status ? applyRsvpResponse(guest, buildResponse()) : null;

  function handleStatusChange(next: RsvpAnswer) {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      track("rsvp_started", {});
    }
    setStatus(next);
  }

  function handleLanguageChange(next: Language) {
    setLanguage(next);
    track("rsvp_language_switched", { language: next });
  }

  function toggleDietary(tag: Dietary) {
    setDietary((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!status) return;

    const applyResult = applyRsvpResponse(guest, buildResponse());
    setResult(applyResult);
    track("rsvp_submitted", { status, plusOnes: applyResult.guest.plusOnes });
  }

  if (result) {
    return (
      <div dir={dir} data-testid="rsvp-form">
        <RsvpBrandHeader wedding={wedding} language={language} />
        <div className="mt-6">
          <Confirmation result={result} language={language} onEdit={() => setResult(null)} />
        </div>
      </div>
    );
  }

  const showAttendanceDetails = status === "yes" || status === "maybe";
  const allergySelected = dietary.includes("allergy");
  const allergyMissingNote = allergySelected && !allergyNote.trim();

  return (
    <div dir={dir} data-testid="rsvp-form" className="flex flex-col gap-6">
      <RsvpBrandHeader wedding={wedding} language={language} />

      <LanguageSwitcher language={language} onChange={handleLanguageChange} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex gap-2" role="group" aria-label={strings.heading}>
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              data-testid={`rsvp-answer-${option}`}
              aria-pressed={status === option}
              onClick={() => handleStatusChange(option)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                status === option
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-zinc-300 text-black dark:border-zinc-600 dark:text-zinc-50"
              }`}
            >
              {strings[option]}
            </button>
          ))}
        </div>

        {showAttendanceDetails && guest.plusOnesAllowed > 0 && (
          <div>
            <p className="text-sm font-medium text-black dark:text-zinc-50">
              {strings.plusOnesLabel}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                data-testid="rsvp-plus-ones-decrement"
                onClick={() => setPlusOnes((n) => Math.max(0, n - 1))}
                disabled={plusOnes <= 0}
                className="rounded-full border border-zinc-300 px-3 py-1 text-black disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-50"
              >
                −
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={guest.plusOnesAllowed}
                value={plusOnes}
                onChange={(e) => setPlusOnes(Number(e.target.value) || 0)}
                data-testid="rsvp-plus-ones-input"
                className="w-14 rounded-md border border-zinc-300 px-2 py-1 text-center text-black dark:border-zinc-600 dark:bg-black dark:text-zinc-50"
              />
              <button
                type="button"
                data-testid="rsvp-plus-ones-increment"
                onClick={() => setPlusOnes((n) => Math.min(guest.plusOnesAllowed, n + 1))}
                disabled={plusOnes >= guest.plusOnesAllowed}
                className="rounded-full border border-zinc-300 px-3 py-1 text-black disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-50"
              >
                +
              </button>
            </div>
          </div>
        )}

        {showAttendanceDetails && (
          <div>
            <p className="text-sm font-medium text-black dark:text-zinc-50">
              {strings.dietaryHeading}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DIETARY_TAGS.map((tag) => (
                <label
                  key={tag}
                  className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-black dark:border-zinc-600 dark:text-zinc-50"
                >
                  <input
                    type="checkbox"
                    data-testid={`rsvp-dietary-${tag}`}
                    checked={dietary.includes(tag)}
                    onChange={() => toggleDietary(tag)}
                  />
                  {strings.dietaryLabels[tag]}
                </label>
              ))}
            </div>

            {allergySelected && (
              <div className="mt-3">
                <label className="text-sm font-medium text-black dark:text-zinc-50">
                  {strings.allergyNoteLabel}
                </label>
                <textarea
                  data-testid="rsvp-allergy-note"
                  value={allergyNote}
                  onChange={(e) => setAllergyNote(e.target.value)}
                  placeholder={strings.allergyNotePlaceholder}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-2 py-1 text-black dark:border-zinc-600 dark:bg-black dark:text-zinc-50"
                />
                {allergyMissingNote && (
                  <p
                    data-testid="rsvp-allergy-warning"
                    className="mt-1 text-sm text-amber-700 dark:text-amber-400"
                  >
                    {strings.allergyWarning}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {preview && preview.warnings.length > 0 && (
          <ul className="text-sm text-amber-700 dark:text-amber-400">
            {preview.warnings.map((warning) => (
              <li key={warning} data-testid="rsvp-warning">
                {warning}
              </li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          data-testid="rsvp-submit"
          disabled={!status}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-rose-500"
        >
          {strings.submit}
        </button>
      </form>
    </div>
  );
}
