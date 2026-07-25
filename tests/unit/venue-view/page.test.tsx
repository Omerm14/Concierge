import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import VenueViewPage from "@/app/venue-view/page";

describe("<VenueViewPage />", () => {
  afterEach(cleanup);

  it("renders without throwing", () => {
    expect(() => render(<VenueViewPage />)).not.toThrow();
  });

  it("carries a dark-background class on the page container, guarding against white-on-white text in dark mode", () => {
    const { container } = render(<VenueViewPage />);
    const pageContainer = container.firstElementChild;

    expect(pageContainer).not.toBeNull();
    expect(pageContainer?.className).toMatch(/dark:bg-/);
  });

  it("keeps the light-mode background unchanged", () => {
    const { container } = render(<VenueViewPage />);
    const pageContainer = container.firstElementChild;

    expect(pageContainer?.className).toMatch(/\bbg-white\b/);
  });

  it("leaves print styles untouched (white sheet, black text)", () => {
    const { container } = render(<VenueViewPage />);
    const pageContainer = container.firstElementChild;

    expect(pageContainer?.className).toMatch(/print:p-0/);
    expect(container.innerHTML).toMatch(/print:text-black/);
  });
});
