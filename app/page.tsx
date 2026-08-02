"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import FilePicker from "@/components/FilePicker";
import ItemList from "@/components/ItemList";
import {
  createItem,
  updateItemCategory,
  updateItemPriority,
  updateItemText,
  updateItemUrgency,
  type Category,
  type Item,
  type Urgency,
} from "@/lib/parser";

const FILE_ID_KEY = "memoApp.fileId";
const FILE_NAME_KEY = "memoApp.fileName";

export default function Home() {
  const { data: session, status } = useSession();
  const [fileId, setFileId] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(FILE_ID_KEY)
  );
  const [fileName, setFileName] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(FILE_NAME_KEY)
  );
  const [items, setItems] = useState<Item[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/drive/file?fileId=${id}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setItems(data.items);
    } catch (e) {
      setError("読み込みに失敗しました: " + String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session?.accessToken || !fileId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loadItems fetches external data on mount/id change
    void loadItems(fileId);
  }, [session?.accessToken, fileId, loadItems]);

  async function persist(nextItems: Item[]) {
    if (!fileId) return;
    setItems(nextItems);
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/drive/file", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId, items: nextItems }),
      });
      if (!res.ok) throw new Error(await res.text());
    } catch (e) {
      setError("保存に失敗しました: " + String(e));
    } finally {
      setSaving(false);
    }
  }

  function handlePicked(id: string, name: string) {
    localStorage.setItem(FILE_ID_KEY, id);
    localStorage.setItem(FILE_NAME_KEY, name);
    setFileId(id);
    setFileName(name);
  }

  function handleTextChange(id: string, bodyText: string) {
    if (!items) return;
    const next = items.map((item) =>
      item.id === id ? updateItemText(item, bodyText) : item
    );
    void persist(next);
  }

  function handleCategoryChange(id: string, category: Category) {
    if (!items) return;
    const next = items.map((item) =>
      item.id === id ? updateItemCategory(item, category) : item
    );
    void persist(next);
  }

  function handleUrgencyChange(id: string, urgency: Urgency) {
    if (!items) return;
    const next = items.map((item) =>
      item.id === id ? updateItemUrgency(item, urgency) : item
    );
    void persist(next);
  }

  function handlePriorityChange(id: string, priority: number) {
    if (!items) return;
    const next = items.map((item) =>
      item.id === id ? updateItemPriority(item, priority) : item
    );
    void persist(next);
  }

  function handleMove(id: string, category: Category, urgency: Urgency) {
    if (!items) return;
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const withCategory = updateItemCategory(item, category);
      return category === "buy" || category === "todo"
        ? updateItemUrgency(withCategory, urgency)
        : withCategory;
    });
    void persist(next);
  }

  function handleAddNew(category: Category, urgency: Urgency, bodyText: string) {
    if (!items) return;
    const item = createItem(category, urgency, bodyText);
    void persist([item, ...items]);
  }

  if (status === "loading") {
    return <Centered>読み込み中...</Centered>;
  }

  if (!session) {
    return (
      <Centered>
        <button
          onClick={() => signIn("google")}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Googleでログイン
        </button>
      </Centered>
    );
  }

  if (session.error === "RefreshAccessTokenError") {
    return (
      <Centered>
        <p className="mb-4">セッションの有効期限が切れました。再ログインしてください。</p>
        <button
          onClick={() => signIn("google")}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          再ログイン
        </button>
      </Centered>
    );
  }

  if (!fileId) {
    return (
      <Centered>
        <p className="mb-1">マスターファイルを選択してください</p>
        <p className="mb-4 text-sm text-neutral-400">
          ログイン中のアカウント: {session.user?.email}
          <br />
          Picker内で表示されるアカウントと一致しているか確認してください
        </p>
        <FilePicker accessToken={session.accessToken!} onPicked={handlePicked} />
      </Centered>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 p-4">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">メモアプリ</h1>
          <p className="text-sm text-neutral-400">{fileName}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {saving && <span className="text-neutral-500">保存中...</span>}
          <button
            className="text-neutral-400 underline hover:text-neutral-200"
            onClick={() => {
              localStorage.removeItem(FILE_ID_KEY);
              localStorage.removeItem(FILE_NAME_KEY);
              setFileId(null);
              setItems(null);
            }}
          >
            ファイル変更
          </button>
          <button
            className="text-neutral-400 underline hover:text-neutral-200"
            onClick={() => signOut()}
          >
            ログアウト
          </button>
        </div>
      </header>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {loading && <p>読み込み中...</p>}
      {items && (
        <ItemList
          items={items}
          onTextChange={handleTextChange}
          onCategoryChange={handleCategoryChange}
          onUrgencyChange={handleUrgencyChange}
          onPriorityChange={handlePriorityChange}
          onMove={handleMove}
          onAddNew={handleAddNew}
        />
      )}
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
      {children}
    </div>
  );
}
