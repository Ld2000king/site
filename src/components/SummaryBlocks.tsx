"use client";

import { useState } from "react";

type Block = { id: string; content: string; isKey: boolean };

export default function SummaryBlocks({
  summaryId,
  initialBlocks,
}: {
  summaryId: string;
  initialBlocks: Block[];
}) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [focusMode, setFocusMode] = useState(false);
  const [newBlock, setNewBlock] = useState("");
  const [adding, setAdding] = useState(false);

  async function toggleKey(id: string) {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    const isKey = !block.isKey;
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, isKey } : b)));
    await fetch(`/api/summary-blocks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isKey }),
    });
  }

  async function removeBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    await fetch(`/api/summary-blocks/${id}`, { method: "DELETE" });
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!newBlock.trim()) return;
    setAdding(true);
    try {
      const res = await fetch(`/api/summaries/${summaryId}/blocks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newBlock.trim() }),
      });
      if (res.ok) {
        const created = await res.json();
        setBlocks((prev) => [...prev, { id: created.id, content: created.content, isKey: false }]);
        setNewBlock("");
      }
    } finally {
      setAdding(false);
    }
  }

  const keyCount = blocks.filter((b) => b.isKey).length;
  const visibleBlocks = focusMode ? blocks.filter((b) => b.isKey) : blocks;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {keyCount} מתוך {blocks.length} קטעים מסומנים כחשובים
        </p>
        <button
          onClick={() => setFocusMode((v) => !v)}
          disabled={keyCount === 0}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-40 ${
            focusMode
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          {focusMode ? "הצגת הכל" : "מצב תמצית (רק המסומן)"}
        </button>
      </div>

      {visibleBlocks.length === 0 ? (
        <p className="text-sm text-slate-400">אין קטעים להצגה.</p>
      ) : (
        <ul className="space-y-2">
          {visibleBlocks.map((block) => (
            <li
              key={block.id}
              className={`flex items-start gap-3 rounded-xl p-4 shadow-sm ring-1 transition ${
                block.isKey
                  ? "bg-amber-50 ring-amber-200"
                  : "bg-white ring-slate-200"
              }`}
            >
              <input
                type="checkbox"
                checked={block.isKey}
                onChange={() => toggleKey(block.id)}
                className="mt-1.5 h-4 w-4 accent-amber-500"
                title="סמן כחשוב"
              />
              <p className="flex-1 whitespace-pre-wrap text-slate-800">{block.content}</p>
              <button
                onClick={() => removeBlock(block.id)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                מחיקה
              </button>
            </li>
          ))}
        </ul>
      )}

      {!focusMode && (
        <form onSubmit={addBlock} className="flex gap-2 pt-2">
          <input
            value={newBlock}
            onChange={(e) => setNewBlock(e.target.value)}
            placeholder="הוספת קטע חדש לסיכום"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            disabled={adding || !newBlock.trim()}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-50"
          >
            הוספה
          </button>
        </form>
      )}
    </div>
  );
}
