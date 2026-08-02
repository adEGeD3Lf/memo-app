"use client";

import { useState } from "react";
import { getDisplayText, type Category, type Item, type Urgency } from "@/lib/parser";
import Picker, { type PickerOption } from "./Picker";

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "schedule", label: "予定" },
  { value: "buy", label: "買う物" },
  { value: "todo", label: "やること" },
  { value: "memo", label: "その他" },
];

const URGENCY_PICKER_OPTIONS: PickerOption<Urgency>[] = [
  { value: "now", label: "すぐ", style: "bg-rose-900/60 text-white" },
  { value: "soon", label: "早め", style: "bg-amber-900/60 text-white" },
  { value: "none", label: "時なし", style: "bg-neutral-700 text-white" },
];

const PRIORITY_PICKER_OPTIONS: PickerOption<number>[] = [
  { value: 0, label: "・", style: "bg-neutral-700 text-white" },
  { value: 1, label: "★", style: "bg-orange-900/60 text-white" },
  { value: 2, label: "★★", style: "bg-orange-900/60 text-white" },
  { value: 3, label: "★★★", style: "bg-orange-900/60 text-white" },
];

const CATEGORY_STYLE: Record<Category, string> = {
  schedule: "bg-indigo-950 border-white/5",
  buy: "bg-[#24342B] border-white/5",
  todo: "bg-[#382D26] border-white/5",
  memo: "bg-[#36293F] border-white/5",
  done: "bg-neutral-700 border-white/5",
};

interface Props {
  item: Item;
  onTextChange: (id: string, bodyText: string) => void;
  onCategoryChange: (id: string, category: Category) => void;
  onUrgencyChange: (id: string, urgency: Urgency) => void;
  onPriorityChange: (id: string, priority: number) => void;
}

export default function ItemCard({
  item,
  onTextChange,
  onCategoryChange,
  onUrgencyChange,
  onPriorityChange,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(getDisplayText(item));

  const displayText = getDisplayText(item);
  const lines = displayText.split("\n");
  const isMulti = lines.length > 1;

  const commit = () => {
    setEditing(false);
    setExpanded(false);
    const current = getDisplayText(item);
    if (draft !== current) {
      onTextChange(item.id, draft);
    }
  };

  const categoryOptions =
    item.category === "done"
      ? [...CATEGORY_OPTIONS, { value: "done" as const, label: "済" }]
      : CATEGORY_OPTIONS;

  return (
    <div
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", item.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className={`cursor-grab rounded-lg border p-3 active:cursor-grabbing ${CATEGORY_STYLE[item.category]}`}
    >
      {editing && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 p-4"
          onClick={commit}
        >
          <div className="w-full max-w-2xl">
            <button
              type="button"
              className="mb-2 rounded bg-neutral-800 px-3 py-1.5 text-sm text-white"
              onClick={(e) => {
                e.stopPropagation();
                commit();
              }}
            >
              ← 戻る
            </button>
            <textarea
              autoFocus
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Escape") commit();
              }}
              className="h-[60vh] w-full whitespace-pre-wrap rounded-lg border border-neutral-700 bg-neutral-900 p-4 text-base text-neutral-100"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>
        </div>
      )}
      {!editing && (
        <div
          className="cursor-pointer whitespace-pre-wrap text-sm"
          onClick={() => {
            if (isMulti && !expanded) {
              setExpanded(true);
              return;
            }
            setDraft(displayText);
            setEditing(true);
          }}
        >
          {isMulti && !expanded ? (
            <>
              {lines[0]}
              <span className="text-white"> …</span>
            </>
          ) : (
            displayText
          )}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Picker
          value={item.priority}
          options={PRIORITY_PICKER_OPTIONS}
          onChange={(p) => onPriorityChange(item.id, p)}
        />

        {(item.category === "buy" || item.category === "todo") && (
          <Picker
            value={item.urgency}
            options={URGENCY_PICKER_OPTIONS}
            onChange={(u) => onUrgencyChange(item.id, u)}
          />
        )}

        <select
          className="rounded border border-neutral-700 bg-neutral-900 p-1 text-xs text-neutral-100"
          value={item.category}
          onChange={(e) =>
            onCategoryChange(item.id, e.target.value as Category)
          }
        >
          {categoryOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {item.category !== "done" && (
          <button
            className="rounded bg-neutral-800 px-2 py-1 text-xs text-neutral-300 hover:bg-neutral-700"
            onClick={() => onCategoryChange(item.id, "done")}
          >
            済にする
          </button>
        )}
      </div>
    </div>
  );
}
