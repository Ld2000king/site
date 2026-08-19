"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Highlight = { id: string; timestampSec: number; note: string };

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function VideoPlayer({
  videoId,
  src,
  initialHighlights,
}: {
  videoId: string;
  src: string;
  initialHighlights: Highlight[];
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [highlights, setHighlights] = useState(initialHighlights);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  function jumpTo(sec: number) {
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
      videoRef.current.play();
    }
  }

  async function addHighlight(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim() || !videoRef.current) return;
    setSaving(true);
    try {
      const timestampSec = videoRef.current.currentTime;
      const res = await fetch(`/api/videos/${videoId}/highlights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timestampSec, note: note.trim() }),
      });
      if (res.ok) {
        const created = await res.json();
        setHighlights((prev) => [...prev, created].sort((a, b) => a.timestampSec - b.timestampSec));
        setNote("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function removeHighlight(id: string) {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/highlights/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <video ref={videoRef} src={src} controls className="w-full rounded-2xl bg-black" />
        <form onSubmit={addHighlight} className="mt-3 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="הוסיפו נקודה חשובה ברגע הנוכחי בסרטון…"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            disabled={saving || !note.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            סימון
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          נקודות חשובות ({highlights.length})
        </h2>
        {highlights.length === 0 ? (
          <p className="text-sm text-slate-400">עדיין אין נקודות מסומנות.</p>
        ) : (
          <ul className="space-y-2">
            {highlights.map((h) => (
              <li
                key={h.id}
                className="flex items-start justify-between gap-2 rounded-xl bg-white p-3 text-sm shadow-sm ring-1 ring-slate-200"
              >
                <button
                  onClick={() => jumpTo(h.timestampSec)}
                  className="flex-1 text-right"
                >
                  <span className="font-mono text-indigo-600">{formatTime(h.timestampSec)}</span>
                  <p className="mt-0.5 text-slate-700">{h.note}</p>
                </button>
                <button
                  onClick={() => removeHighlight(h.id)}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  מחיקה
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
