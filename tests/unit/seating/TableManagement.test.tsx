import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SeatingBoard } from "@/components/seating/SeatingBoard";
import type { Guest, SeatingArrangement, Table } from "@/lib/guests/types";

function makeGuest(overrides: Partial<Guest> & { id: string }): Guest {
  return {
    fullName: `Guest ${overrides.id}`,
    side: "bride",
    groups: [],
    dietary: [],
    rsvpStatus: "yes",
    plusOnesAllowed: 0,
    ...overrides,
  };
}

const guests: Guest[] = Array.from({ length: 4 }, (_, i) => makeGuest({ id: `g${i + 1}` }));
const tables: Table[] = [
  { id: "t1", label: "Table 1", capacity: 2 },
  { id: "t2", label: "Table 2", capacity: 4 },
];
const initialArrangement: SeatingArrangement = {
  tables,
  assignments: { g1: "t1", g2: "t1" },
};

describe("<SeatingBoard /> table management", () => {
  afterEach(() => {
    cleanup();
  });

  it("AC1: adding a table appends an empty, droppable TableCard", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.type(screen.getByTestId("add-table-label-input"), "Table 3");
    await user.clear(screen.getByTestId("add-table-capacity-input"));
    await user.type(screen.getByTestId("add-table-capacity-input"), "6");
    await user.click(screen.getByTestId("add-table-submit"));

    const cards = screen.getAllByText("Table 3");
    expect(cards.length).toBeGreaterThan(0);
    const newCard = cards[0].closest("[data-table-id]") as HTMLElement;
    expect(within(newCard).getByText("0/6")).toBeInTheDocument();
  });

  it("does not add a table with a blank label", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.click(screen.getByTestId("add-table-submit"));

    expect(screen.getAllByTestId(/^table-t\d+$/)).toHaveLength(2);
    expect(screen.getByTestId("table-t1")).toBeInTheDocument();
    expect(screen.getByTestId("table-t2")).toBeInTheDocument();
  });

  it("AC2: renaming a table and changing capacity updates the card", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.click(screen.getByTestId("table-t2-edit"));
    const labelInput = screen.getByTestId("table-t2-label-input");
    await user.clear(labelInput);
    await user.type(labelInput, "Family Table");
    const capacityInput = screen.getByTestId("table-t2-capacity-input");
    await user.clear(capacityInput);
    await user.type(capacityInput, "10");
    await user.click(screen.getByTestId("table-t2-save"));

    expect(within(screen.getByTestId("table-t2")).getByText("Family Table")).toBeInTheDocument();
    expect(within(screen.getByTestId("table-t2")).getByText("0/10")).toBeInTheDocument();
  });

  it("AC2: lowering capacity below the seated count does not evict guests", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.click(screen.getByTestId("table-t1-edit"));
    const capacityInput = screen.getByTestId("table-t1-capacity-input");
    await user.clear(capacityInput);
    await user.type(capacityInput, "1");
    await user.click(screen.getByTestId("table-t1-save"));

    // Both g1 and g2 remain seated at t1 even though capacity is now below 2.
    expect(within(screen.getByTestId("table-t1")).getByTestId("chip-g1")).toBeInTheDocument();
    expect(within(screen.getByTestId("table-t1")).getByTestId("chip-g2")).toBeInTheDocument();
    expect(within(screen.getByTestId("table-t1")).getByText("2/1")).toBeInTheDocument();
  });

  it("AC4: capacity below 1 is clamped to 1, not left non-positive", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.click(screen.getByTestId("table-t2-edit"));
    const capacityInput = screen.getByTestId("table-t2-capacity-input");
    await user.clear(capacityInput);
    await user.type(capacityInput, "0");
    await user.click(screen.getByTestId("table-t2-save"));

    expect(within(screen.getByTestId("table-t2")).getByText("0/1")).toBeInTheDocument();
  });

  it("AC4: an empty label is rejected — the old label is kept", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    await user.click(screen.getByTestId("table-t2-edit"));
    const labelInput = screen.getByTestId("table-t2-label-input");
    await user.clear(labelInput);
    await user.click(screen.getByTestId("table-t2-save"));

    expect(within(screen.getByTestId("table-t2")).getByText("Table 2")).toBeInTheDocument();
  });

  it("AC3: removing an empty table just removes it", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    expect(screen.getByTestId("table-t2")).toBeInTheDocument();
    await user.click(screen.getByTestId("table-t2-remove"));

    expect(screen.queryByTestId("table-t2")).not.toBeInTheDocument();
    expect(screen.getByTestId("unassigned-count")).toHaveTextContent("(2)");
  });

  it("AC3: removing a table with seated guests moves them to the unassigned tray", async () => {
    const user = userEvent.setup();
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    expect(screen.getByTestId("unassigned-count")).toHaveTextContent("(2)");
    await user.click(screen.getByTestId("table-t1-remove"));

    expect(screen.queryByTestId("table-t1")).not.toBeInTheDocument();
    expect(screen.getByTestId("unassigned-count")).toHaveTextContent("(4)");
    expect(within(screen.getByTestId("unassigned-tray")).getByTestId("chip-g1")).toBeInTheDocument();
    expect(within(screen.getByTestId("unassigned-tray")).getByTestId("chip-g2")).toBeInTheDocument();
  });

  it("AC5: existing drag-to-seat behavior is unaffected by the table management UI", () => {
    Element.prototype.setPointerCapture = () => {};
    Element.prototype.releasePointerCapture = () => {};
    render(<SeatingBoard guests={guests} initialArrangement={initialArrangement} />);

    const chip = screen.getByTestId("chip-g3");
    const targetTable = screen.getByTestId("table-t2");
    document.elementFromPoint = () => targetTable;

    fireEvent.pointerDown(chip, { pointerId: 1 });
    fireEvent.pointerUp(chip, { pointerId: 1, clientX: 1, clientY: 1 });

    expect(within(screen.getByTestId("table-t2")).getByTestId("chip-g3")).toBeInTheDocument();
  });
});
