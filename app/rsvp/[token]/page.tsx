import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoGuests, demoWedding } from "@/lib/fixtures/demo-wedding";
import { RsvpForm } from "@/components/rsvp/RsvpForm";

export const metadata: Metadata = {
  title: `${demoWedding.coupleDisplayName} — RSVP`,
  description: "Let the couple know if you can make it to the wedding.",
};

// v0 renders the shared mock dataset only — no DB, no fetch, no auth, no
// real guest data. `token` is a mock in-memory guest id (not a persisted
// invite token); the real per-guest link/access model is a separate 🔒
// ticket (CON-29). This page never saves the guest's reply anywhere.
export default async function RsvpPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const guest = demoGuests.find((candidate) => candidate.id === token);

  if (!guest) {
    notFound();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-white px-4 py-10 dark:bg-black">
      <RsvpForm guest={guest} wedding={demoWedding} />
    </div>
  );
}
