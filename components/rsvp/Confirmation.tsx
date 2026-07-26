"use client";

import type { Language } from "@/lib/guests/types";
import type { ApplyRsvpResult } from "@/lib/rsvp/types";
import { RSVP_STRINGS } from "@/lib/i18n/rsvp-strings";

const STATUS_MESSAGE_KEY = {
  yes: "confirmedYes",
  no: "confirmedNo",
  maybe: "confirmedMaybe",
} as const;

export function Confirmation({
  result,
  language,
  onEdit,
}: {
  result: ApplyRsvpResult;
  language: Language;
  onEdit: () => void;
}) {
  const strings = RSVP_STRINGS[language];
  const { guest, warnings } = result;
  const dietaryTags = guest.dietary.filter((tag) => tag !== "none");

  return (
    <div data-testid="rsvp-confirmation" className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
          {strings.confirmedHeading}
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          {strings[STATUS_MESSAGE_KEY[guest.rsvpStatus === "pending" ? "maybe" : guest.rsvpStatus]]}
        </p>
      </div>

      {guest.rsvpStatus === "yes" && (
        <div className="text-sm text-black dark:text-zinc-50">
          <p>
            {strings.plusOnesSummary}: <span data-testid="rsvp-confirmed-plus-ones">{guest.plusOnes}</span>
          </p>
          {dietaryTags.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {dietaryTags.map((tag) => (
                <li key={tag}>{strings.dietaryLabels[tag]}</li>
              ))}
            </ul>
          )}
          {guest.allergyNote && <p className="mt-1 italic">{guest.allergyNote}</p>}
        </div>
      )}

      {warnings.length > 0 && (
        <ul className="text-sm text-amber-700 dark:text-amber-400">
          {warnings.map((warning) => (
            <li key={warning} data-testid="rsvp-warning">
              {warning}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        data-testid="rsvp-edit"
        onClick={onEdit}
        className="self-start rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-black hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900"
      >
        {strings.editResponse}
      </button>
    </div>
  );
}
