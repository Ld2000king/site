"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddPastExamForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [session, setSession] = useState("");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/past-exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          year: year ? Number(year) : null,
          session: session.trim() || null,
          semester: semester.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "שגיאה בשמירה");
        return;
      }
      setTitle("");
      setYear("");
      setSession("");
      setSemester("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
      <div className="flex-1 basis-40">
        <label className="mb-1 block text-xs font-medium text-slate-500">שם המבחן</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="למשל: מועד א׳ תשפ״ה"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="w-24">
        <label className="mb-1 block text-xs font-medium text-slate-500">שנה</label>
        <input
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="2025"
          inputMode="numeric"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="w-24">
        <label className="mb-1 block text-xs font-medium text-slate-500">מועד</label>
        <input
          value={session}
          onChange={(e) => setSession(e.target.value)}
          placeholder="א׳"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="w-28">
        <label className="mb-1 block text-xs font-medium text-slate-500">סמסטר</label>
        <input
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          placeholder="ב׳"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={loading || !title.trim()}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "מוסיף…" : "הוספת מבחן"}
      </button>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </form>
  );
}
