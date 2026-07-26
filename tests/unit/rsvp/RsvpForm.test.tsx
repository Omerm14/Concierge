import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpForm } from "@/components/rsvp/RsvpForm";
import { resetAnalyticsSink, setAnalyticsSink } from "@/lib/analytics/track";
import type { Guest } from "@/lib/guests/types";
import type { WeddingProfile } from "@/lib/wedding/types";

function makeGuest(overrides: Partial<Guest> = {}): Guest {
  return {
    id: "guest-1",
    fullName: "John Smith",
    phone: "+1-415-555-0100",
    side: "bride",
    groups: [],
    dietary: [],
    rsvpStatus: "pending",
    plusOnesAllowed: 2,
    ...overrides,
  };
}

const wedding: WeddingProfile = {
  coupleDisplayName: "Noa & Itay",
  weddingDate: "2026-09-17",
  venueName: "Gan HaShlosha Gardens",
  defaultLanguage: "he",
};

describe("<RsvpForm />", () => {
  afterEach(() => {
    cleanup();
    resetAnalyticsSink();
  });

  it("AC1: renders couple-branding with no 'Concierge' text and a one-tap yes/no/maybe", () => {
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    expect(screen.getByText("Noa & Itay")).toBeInTheDocument();
    expect(screen.queryByText(/Concierge/)).not.toBeInTheDocument();
    expect(screen.getByTestId("rsvp-answer-yes")).toBeInTheDocument();
    expect(screen.getByTestId("rsvp-answer-no")).toBeInTheDocument();
    expect(screen.getByTestId("rsvp-answer-maybe")).toBeInTheDocument();
  });

  it("AC2: yes + plus-ones within the allowance shows a confirmation reflecting the reducer result", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest({ plusOnesAllowed: 2 })} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-plus-ones-increment"));
    await user.click(screen.getByTestId("rsvp-submit"));

    expect(screen.getByTestId("rsvp-confirmation")).toBeInTheDocument();
    expect(screen.getByTestId("rsvp-confirmed-plus-ones")).toHaveTextContent("1");
  });

  it("AC2: plus-ones above the allowance is clamped by the reducer, with the warning surfaced", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest({ plusOnesAllowed: 1 })} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    const input = screen.getByTestId("rsvp-plus-ones-input");
    await user.clear(input);
    await user.type(input, "5");
    await user.click(screen.getByTestId("rsvp-submit"));

    expect(screen.getByTestId("rsvp-confirmed-plus-ones")).toHaveTextContent("1");
    expect(screen.getByTestId("rsvp-warning").textContent).toMatch(/clamped/);
  });

  it("plus-ones increment/decrement buttons are capped at the guest's allowance", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest({ plusOnesAllowed: 1 })} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    const increment = screen.getByTestId("rsvp-plus-ones-increment");

    await user.click(increment);
    expect(screen.getByTestId("rsvp-plus-ones-input")).toHaveValue(1);
    expect(increment).toBeDisabled();
  });

  it("AC3: 'no' hides plus-ones/dietary and zeroes plus-ones per the reducer", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest({ plusOnesAllowed: 2 })} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-no"));
    expect(screen.queryByTestId("rsvp-plus-ones-input")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("rsvp-submit"));

    expect(screen.getByTestId("rsvp-confirmation")).toBeInTheDocument();
    expect(screen.queryByTestId("rsvp-confirmed-plus-ones")).not.toBeInTheDocument();
  });

  it("AC4: initial language matches CON-10 detection for the guest; switcher changes labels; He/Ar render RTL", async () => {
    const user = userEvent.setup();
    render(
      <RsvpForm
        guest={makeGuest({ fullName: "דוד לוי", phone: "050-123-4567" })}
        wedding={wedding}
      />,
    );

    expect(screen.getByTestId("rsvp-form")).toHaveAttribute("dir", "rtl");
    expect(screen.getByTestId("rsvp-answer-yes")).toHaveTextContent("מגיע/ה");

    await user.click(screen.getByTestId("language-en"));

    expect(screen.getByTestId("rsvp-form")).toHaveAttribute("dir", "ltr");
    expect(screen.getByTestId("rsvp-answer-yes")).toHaveTextContent("I'll be there");

    await user.click(screen.getByTestId("language-ar"));
    expect(screen.getByTestId("rsvp-form")).toHaveAttribute("dir", "rtl");
  });

  it("AC5: selecting allergy without a note surfaces the reducer warning inline before submit", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-dietary-allergy"));

    expect(screen.getByTestId("rsvp-allergy-warning")).toBeInTheDocument();
    expect(screen.getByTestId("rsvp-warning").textContent).toMatch(/allergyNote/);
  });

  it("does not warn once an allergy note is provided", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-dietary-allergy"));
    await user.type(screen.getByTestId("rsvp-allergy-note"), "Peanuts");

    expect(screen.queryByTestId("rsvp-allergy-warning")).not.toBeInTheDocument();
    expect(screen.queryByTestId("rsvp-warning")).not.toBeInTheDocument();
  });

  it("the submit button is disabled until an answer is chosen", () => {
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    expect(screen.getByTestId("rsvp-submit")).toBeDisabled();
  });

  it("Edit response returns from the confirmation back to the editable form", async () => {
    const user = userEvent.setup();
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-submit"));
    await user.click(screen.getByTestId("rsvp-edit"));

    expect(screen.getByTestId("rsvp-submit")).toBeInTheDocument();
  });
});

describe("<RsvpForm /> funnel events", () => {
  afterEach(() => {
    cleanup();
    resetAnalyticsSink();
  });

  it("fires rsvp_page_opened exactly once on mount with the detected language", () => {
    const sink = vi.fn();
    setAnalyticsSink(sink);

    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);

    expect(sink).toHaveBeenCalledTimes(1);
    expect(sink).toHaveBeenCalledWith("rsvp_page_opened", { language: "en" });
  });

  it("fires rsvp_started exactly once, on the first answer tap", async () => {
    const user = userEvent.setup();
    const sink = vi.fn();
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);
    setAnalyticsSink(sink);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-answer-no"));

    expect(sink.mock.calls.filter(([event]) => event === "rsvp_started")).toHaveLength(1);
  });

  it("fires rsvp_language_switched with the new language", async () => {
    const user = userEvent.setup();
    const sink = vi.fn();
    render(<RsvpForm guest={makeGuest()} wedding={wedding} />);
    setAnalyticsSink(sink);

    await user.click(screen.getByTestId("language-ru"));

    expect(sink).toHaveBeenCalledWith("rsvp_language_switched", { language: "ru" });
  });

  it("fires rsvp_submitted with the final status and plus-ones", async () => {
    const user = userEvent.setup();
    const sink = vi.fn();
    render(<RsvpForm guest={makeGuest({ plusOnesAllowed: 2 })} wedding={wedding} />);
    setAnalyticsSink(sink);

    await user.click(screen.getByTestId("rsvp-answer-yes"));
    await user.click(screen.getByTestId("rsvp-plus-ones-increment"));
    await user.click(screen.getByTestId("rsvp-submit"));

    expect(sink).toHaveBeenCalledWith("rsvp_submitted", { status: "yes", plusOnes: 1 });
  });
});
