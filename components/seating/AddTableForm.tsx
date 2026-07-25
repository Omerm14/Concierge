"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export function AddTableForm({ onAdd }: { onAdd: (label: string, capacity: number) => void }) {
  const [label, setLabel] = useState("");
  const [capacity, setCapacity] = useState(8);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAdd(label, capacity);
    setLabel("");
    setCapacity(8);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="add-table-form"
      className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-zinc-300 p-3 dark:border-zinc-700"
    >
      <label className="flex flex-col text-sm text-zinc-600 dark:text-zinc-300">
        Table name
        <input
          type="text"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="e.g. Table 5"
          data-testid="add-table-label-input"
          className="mt-1 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </label>
      <label className="flex flex-col text-sm text-zinc-600 dark:text-zinc-300">
        Capacity
        <input
          type="number"
          min={1}
          value={capacity}
          onChange={(event) => setCapacity(Number(event.target.value))}
          data-testid="add-table-capacity-input"
          className="mt-1 w-20 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </label>
      <button
        type="submit"
        data-testid="add-table-submit"
        className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        Add table
      </button>
    </form>
  );
}
