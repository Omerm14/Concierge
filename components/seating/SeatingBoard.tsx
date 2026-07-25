"use client";

import { useEffect, useState } from "react";
import type { PointerEvent } from "react";
import type { Constraint } from "@/lib/seating/constraints";
import type { Guest, SeatingArrangement } from "@/lib/guests/types";
import { track } from "@/lib/analytics/track";
import { seatingReducer } from "@/lib/seating/reducer";
import { proposeAutoSeat, undoAutoSeat, type AutoSeatProposal } from "@/lib/seating/autoSeatBoard";
import { addTable, removeTable, renameTable, setCapacity } from "@/lib/seating/tables";
import { AddTableForm } from "./AddTableForm";
import { AutoSeatButton } from "./AutoSeatButton";
import { AutoSeatReviewBanner } from "./AutoSeatReviewBanner";
import { GuestChip } from "./GuestChip";
import { TableCard } from "./TableCard";

export function SeatingBoard({
  guests,
  initialArrangement,
  constraints = [],
}: {
  guests: Guest[];
  initialArrangement: SeatingArrangement;
  constraints?: Constraint[];
}) {
  const [arrangement, setArrangement] = useState(initialArrangement);
  const [draggingGuestId, setDraggingGuestId] = useState<string | null>(null);
  const [rejectedGuestName, setRejectedGuestName] = useState<string | null>(null);
  const [proposal, setProposal] = useState<AutoSeatProposal | null>(null);

  const guestsById = new Map(guests.map((guest) => [guest.id, guest]));
  const unassignedGuests = guests.filter((guest) => !(guest.id in arrangement.assignments));

  useEffect(() => {
    track("seating_opened", {});
  }, []);

  function handleAutoSeat() {
    const next = proposeAutoSeat(guests, arrangement.tables, constraints, arrangement);
    setArrangement(next.result.arrangement);
    setProposal(next);
    setRejectedGuestName(null);
    track("auto_seat_run", {
      tableCount: arrangement.tables.length,
      unseatedCount: next.result.unseated.length,
    });
  }

  function handleApprove() {
    setProposal(null);
  }

  function handleUndo() {
    if (!proposal) return;
    setArrangement(undoAutoSeat(proposal));
    setProposal(null);
  }

  // These four use the functional setState form (not the closed-over
  // `arrangement`) because TableCard's save button fires onRename and
  // onSetCapacity back-to-back in one event: two plain-object setArrangement
  // calls both derived from the same stale snapshot would let the second
  // silently clobber the first's change.
  function handleAddTable(label: string, capacity: number) {
    setArrangement((prev) => {
      const result = addTable(prev.tables, { label, capacity: Math.max(1, capacity || 1) });
      return result.warnings.length === 0
        ? { tables: result.tables, assignments: prev.assignments }
        : prev;
    });
  }

  function handleRenameTable(tableId: string, label: string) {
    setArrangement((prev) => {
      const result = renameTable(prev.tables, tableId, label);
      return result.warnings.length === 0
        ? { tables: result.tables, assignments: prev.assignments }
        : prev;
    });
  }

  function handleSetCapacity(tableId: string, capacity: number) {
    setArrangement((prev) => {
      const result = setCapacity(prev.tables, prev, tableId, Math.max(1, capacity || 1));
      return { tables: result.tables, assignments: prev.assignments };
    });
  }

  function handleRemoveTable(tableId: string) {
    setArrangement((prev) => {
      const result = removeTable(prev.tables, prev, tableId);
      let assignments = prev.assignments;
      for (const guestId of result.displacedGuestIds) {
        assignments = seatingReducer({ tables: prev.tables, assignments }, {
          type: "unassign",
          guestId,
        }).arrangement.assignments;
      }
      return { tables: result.tables, assignments };
    });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingGuestId(event.currentTarget.dataset.guestId ?? null);
    setRejectedGuestName(null);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const guestId = event.currentTarget.dataset.guestId;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDraggingGuestId(null);
    if (!guestId) return;

    const dropTarget = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-table-id], [data-tray]");
    if (!dropTarget) return;

    if (dropTarget.dataset.tray !== undefined) {
      const result = seatingReducer(arrangement, { type: "unassign", guestId });
      setArrangement(result.arrangement);
      return;
    }

    const tableId = dropTarget.dataset.tableId;
    if (!tableId) return;

    const result = seatingReducer(arrangement, { type: "assign", guestId, tableId });
    setArrangement(result.arrangement);
    if (result.rejection) {
      setRejectedGuestName(guestsById.get(guestId)?.fullName ?? "Guest");
    } else {
      track("seating_assignment_made", { tableCount: arrangement.tables.length });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AutoSeatButton onAutoSeat={handleAutoSeat} />

      {proposal && (
        <AutoSeatReviewBanner
          score={proposal.result.score}
          unseatedCount={proposal.result.unseated.length}
          onApprove={handleApprove}
          onUndo={handleUndo}
        />
      )}

      <section data-tray="" data-testid="unassigned-tray" aria-labelledby="tray-heading">
        <h2 id="tray-heading" className="text-lg font-medium text-black dark:text-zinc-50">
          Unassigned guests{" "}
          <span data-testid="unassigned-count" className="text-sm font-normal text-zinc-500 dark:text-zinc-400">
            ({unassignedGuests.length})
          </span>
        </h2>
        <div className="mt-2 flex min-h-14 flex-wrap gap-2 rounded-xl border border-dashed border-zinc-300 p-3 dark:border-zinc-700">
          {unassignedGuests.map((guest) => (
            <GuestChip
              key={guest.id}
              guest={guest}
              dragging={draggingGuestId === guest.id}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
            />
          ))}
          {unassignedGuests.length === 0 && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Everyone is seated.</p>
          )}
        </div>
      </section>

      {rejectedGuestName && (
        <p
          role="alert"
          data-testid="rejection-message"
          className="text-sm text-red-600 dark:text-red-400"
        >
          That table is full — pick another table for {rejectedGuestName}.
        </p>
      )}

      <section aria-labelledby="tables-heading">
        <h2 id="tables-heading" className="text-lg font-medium text-black dark:text-zinc-50">
          Tables
        </h2>
        <div className="mt-2">
          <AddTableForm onAdd={handleAddTable} />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {arrangement.tables.map((table) => {
            const seatedGuests = Object.entries(arrangement.assignments)
              .filter(([, tableId]) => tableId === table.id)
              .map(([guestId]) => guestsById.get(guestId))
              .filter((guest): guest is Guest => guest !== undefined);

            return (
              <TableCard
                key={table.id}
                table={table}
                seatedGuests={seatedGuests}
                draggingGuestId={draggingGuestId}
                onChipPointerDown={handlePointerDown}
                onChipPointerUp={handlePointerUp}
                onRename={handleRenameTable}
                onSetCapacity={handleSetCapacity}
                onRemove={handleRemoveTable}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
