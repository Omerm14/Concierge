"use client";

import { useState } from "react";
import type { FormEvent, PointerEvent } from "react";
import type { Guest, Table } from "@/lib/guests/types";
import { GuestChip } from "./GuestChip";

export function TableCard({
  table,
  seatedGuests,
  draggingGuestId,
  onChipPointerDown,
  onChipPointerUp,
  onRename,
  onSetCapacity,
  onRemove,
}: {
  table: Table;
  seatedGuests: Guest[];
  draggingGuestId: string | null;
  onChipPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onChipPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onRename: (id: string, label: string) => void;
  onSetCapacity: (id: string, capacity: number) => void;
  onRemove: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(table.label);
  const [capacity, setCapacity] = useState(table.capacity);
  const isFull = seatedGuests.length >= table.capacity;

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onRename(table.id, label);
    onSetCapacity(table.id, capacity);
    setEditing(false);
  }

  function handleCancel() {
    setLabel(table.label);
    setCapacity(table.capacity);
    setEditing(false);
  }

  return (
    <div
      data-testid={`table-${table.id}`}
      data-table-id={table.id}
      className={`rounded-xl border p-3 ${
        isFull
          ? "border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900"
          : "border-dashed border-zinc-300 dark:border-zinc-700"
      }`}
    >
      {editing ? (
        <form
          onSubmit={handleSave}
          noValidate
          data-testid={`table-${table.id}-edit-form`}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            data-testid={`table-${table.id}-label-input`}
            className="min-w-0 flex-1 rounded border border-zinc-300 px-2 py-1 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <input
            type="number"
            min={1}
            value={capacity}
            onChange={(event) => setCapacity(Number(event.target.value))}
            data-testid={`table-${table.id}-capacity-input`}
            className="w-16 rounded border border-zinc-300 px-2 py-1 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <button
            type="submit"
            data-testid={`table-${table.id}-save`}
            className="rounded bg-black px-2 py-1 text-xs font-medium text-white dark:bg-white dark:text-black"
          >
            Save
          </button>
          <button
            type="button"
            onClick={handleCancel}
            data-testid={`table-${table.id}-cancel`}
            className="rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-medium text-black dark:text-zinc-50">{table.label}</h3>
          <div className="flex items-center gap-2">
            <span
              data-testid={`table-${table.id}-count`}
              className="text-xs text-zinc-500 dark:text-zinc-400"
            >
              {seatedGuests.length}/{table.capacity}
            </span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              data-testid={`table-${table.id}-edit`}
              className="text-xs text-zinc-500 underline dark:text-zinc-400"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onRemove(table.id)}
              data-testid={`table-${table.id}-remove`}
              className="text-xs text-red-600 underline dark:text-red-400"
            >
              Remove
            </button>
          </div>
        </div>
      )}
      <div className="mt-2 flex min-h-12 flex-wrap gap-2">
        {seatedGuests.map((guest) => (
          <GuestChip
            key={guest.id}
            guest={guest}
            dragging={draggingGuestId === guest.id}
            onPointerDown={onChipPointerDown}
            onPointerUp={onChipPointerUp}
          />
        ))}
      </div>
    </div>
  );
}
