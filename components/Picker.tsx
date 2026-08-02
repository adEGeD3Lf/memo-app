"use client";

import { useState } from "react";

export interface PickerOption<T> {
  value: T;
  label: string;
  style: string;
}

interface Props<T> {
  value: T;
  options: PickerOption<T>[];
  onChange: (value: T) => void;
}

export default function Picker<T,>({ value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div
      className="relative"
      tabIndex={-1}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`rounded-full px-2 py-0.5 text-xs ${current.style}`}
        onClick={() => setOpen((o) => !o)}
      >
        {current.label}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-10 mt-1 flex flex-col gap-0.5 rounded-lg border border-neutral-700 bg-neutral-900 p-1 shadow-lg">
          {options.map((opt, i) => (
            <button
              key={i}
              type="button"
              className={`whitespace-nowrap rounded px-2 py-1 text-left text-xs ${opt.style} ${
                opt.value === value ? "ring-1 ring-neutral-300" : ""
              }`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
