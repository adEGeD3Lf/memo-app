"use client";

import { Fragment, useState } from "react";
import type { Category, Item, Urgency } from "@/lib/parser";
import ItemCard from "./ItemCard";
import NewItemCard from "./NewItemCard";

const TABS = [
  { key: "schedule", label: "予定" },
  { key: "tasks", label: "買う物＆やること" },
  { key: "memo", label: "その他（メモ）" },
  { key: "done", label: "済" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const URGENCY_COLUMNS: { value: Category; label: string }[] = [
  { value: "buy", label: "買う物" },
  { value: "todo", label: "やること" },
];

const URGENCY_GROUPS: { value: Urgency; label: string; style: string }[] = [
  { value: "now", label: "すぐ", style: "bg-rose-500/5 border-rose-500/20" },
  { value: "soon", label: "早め", style: "bg-amber-500/5 border-amber-500/20" },
  { value: "none", label: "時なし", style: "bg-neutral-500/5 border-neutral-500/20" },
];

interface Props {
  items: Item[];
  onTextChange: (id: string, bodyText: string) => void;
  onCategoryChange: (id: string, category: Category) => void;
  onUrgencyChange: (id: string, urgency: Urgency) => void;
  onPriorityChange: (id: string, priority: number) => void;
  onMove: (id: string, category: Category, urgency: Urgency) => void;
  onAddNew: (category: Category, urgency: Urgency, bodyText: string) => void;
}

export default function ItemList({
  items,
  onTextChange,
  onCategoryChange,
  onUrgencyChange,
  onPriorityChange,
  onMove,
  onAddNew,
}: Props) {
  const [tab, setTab] = useState<Tab>("tasks");
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  function dropZoneProps(key: string, category: Category, urgency: Urgency) {
    return {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (dragOverKey !== key) setDragOverKey(key);
      },
      onDragLeave: () => {
        setDragOverKey((current) => (current === key ? null : current));
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setDragOverKey(null);
        const id = e.dataTransfer.getData("text/plain");
        if (id) onMove(id, category, urgency);
      },
    };
  }

  function byPriorityDesc(a: Item, b: Item) {
    return b.priority - a.priority;
  }

  function renderCard(item: Item) {
    return (
      <ItemCard
        key={item.id}
        item={item}
        onTextChange={onTextChange}
        onCategoryChange={onCategoryChange}
        onUrgencyChange={onUrgencyChange}
        onPriorityChange={onPriorityChange}
      />
    );
  }

  function renderItemGroup(
    key: string,
    label: string,
    style: string,
    groupItems: Item[],
    category: Category,
    urgency: Urgency
  ) {
    return (
      <div
        key={key}
        {...dropZoneProps(key, category, urgency)}
        className={`min-h-16 self-start rounded-lg border p-2 ${style} ${
          dragOverKey === key ? "ring-2 ring-neutral-300" : ""
        }`}
      >
        <div className="mb-2 flex items-center gap-2 text-sm text-neutral-400">
          <span>{label}</span>
          <span>{groupItems.length}</span>
        </div>
        <div className="flex flex-col gap-2">
          <NewItemCard
            onAdd={(bodyText) => onAddNew(category, urgency, bodyText)}
          />
          {[...groupItems].sort(byPriorityDesc).map(renderCard)}
        </div>
      </div>
    );
  }

  function renderFlatColumn(
    label: string,
    category: Category,
    columnItems: Item[]
  ) {
    return (
      <div className="w-72 shrink-0">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="font-bold">{label}</h2>
          <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
            {columnItems.length}
          </span>
        </div>
        <div
          {...dropZoneProps(category, category, "none")}
          className={`flex min-h-16 flex-col gap-2 rounded-lg border border-transparent p-1 ${
            dragOverKey === category ? "ring-2 ring-neutral-300" : ""
          }`}
        >
          <NewItemCard onAdd={(bodyText) => onAddNew(category, "none", bodyText)} />
          {[...columnItems].sort(byPriorityDesc).map(renderCard)}
        </div>
      </div>
    );
  }

  const scheduleItems = items.filter((i) => i.category === "schedule");
  const doneItems = [...items.filter((i) => i.category === "done")].sort(
    byPriorityDesc
  );
  const memoItems = items.filter((i) => i.category === "memo");

  return (
    <div>
      <div className="mb-4 flex gap-1 border-b border-neutral-800">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`px-3 py-2 text-sm ${
              tab === t.key
                ? "border-b-2 border-neutral-100 font-bold text-neutral-100"
                : "text-neutral-500 hover:text-neutral-300"
            }`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "schedule" &&
        renderFlatColumn("予定", "schedule", scheduleItems)}

      {tab === "tasks" && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          <div
            className="grid gap-x-4 gap-y-5"
            style={{
              gridTemplateColumns: `repeat(${URGENCY_COLUMNS.length}, 18rem)`,
            }}
          >
            {URGENCY_COLUMNS.map((column) => {
              const count = items.filter(
                (i) => i.category === column.value
              ).length;
              return (
                <div key={column.value} className="flex items-center gap-2">
                  <h2 className="font-bold">{column.label}</h2>
                  <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
                    {count}
                  </span>
                </div>
              );
            })}

            {URGENCY_GROUPS.map((group) => (
              <Fragment key={group.value}>
                {URGENCY_COLUMNS.map((column) =>
                  renderItemGroup(
                    `${column.value}:${group.value}`,
                    group.label,
                    group.style,
                    items.filter(
                      (i) =>
                        i.category === column.value &&
                        i.urgency === group.value
                    ),
                    column.value,
                    group.value
                  )
                )}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      {tab === "memo" && renderFlatColumn("その他（メモ）", "memo", memoItems)}

      {tab === "done" && (
        <div className="w-72 shrink-0">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="font-bold">済</h2>
            <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
              {doneItems.length}
            </span>
          </div>
          <div className="flex flex-col gap-2">{doneItems.map(renderCard)}</div>
        </div>
      )}
    </div>
  );
}
