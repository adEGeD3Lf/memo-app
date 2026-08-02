"use client";

import { useState } from "react";

interface Props {
  onAdd: (bodyText: string) => void;
}

export default function NewItemCard({ onAdd }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");

  const commit = () => {
    const trimmed = text.trim();
    setEditing(false);
    setText("");
    if (trimmed) onAdd(trimmed);
  };

  if (editing) {
    return (
      <input
        autoFocus
        className="w-full rounded-lg border border-neutral-700 bg-neutral-900 p-2 text-sm text-neutral-100"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setEditing(false);
            setText("");
          }
        }}
      />
    );
  }

  return (
    <button
      className="rounded-lg border border-dashed border-neutral-700 p-2 text-left text-sm text-white hover:border-neutral-500"
      onClick={() => setEditing(true)}
    >
      + 新規
    </button>
  );
}
