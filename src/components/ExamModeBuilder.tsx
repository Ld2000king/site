"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PastExamOption = { id: string; label: string; questionCount: number };

export default function ExamModeBuilder({
  courseId,
  pastExams,
}: {
  courseId: string;
  pastExams: PastExamOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("מבחן מעורבב");
  const [selected, setSelected] = useState<Set<string>>(new Set(pastExams.map((p) => p.id)));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selected.size === 0) {
      setError("בחרו לפחות מבחן עבר אחד");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/exam-mode/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title,
          pastExamIds: [...selected],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "שגיאה ביצירת המבחן");
        return;
      }
      router.push(`/courses/${courseId}/past-exams/mode/${data.id}`);
    } catch {
      setError("שגיאת רשת");
    } finally {
      setLoading(false);
    }
  }

  const eligible = pastExams.filter((p) => p.questionCount > 0);

  if (eligible.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        צריך להוסיף לפחות מבחן עבר אחד עם שאלות ממוספרות כדי ליצור מבחן מעורבב.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">שם המבחן החדש</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">לערבב שאלות מתוך:</p>
        <ul className="space-y-1">
          {eligible.map((p) => (
            <li key={p.id}>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={() => toggle(p.id)}
                  className="h-4 w-4 accent-indigo-600"
                />
                {p.label}
                <span className="text-xs text-slate-400">({p.questionCount} שאלות)</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "יוצר מבחן…" : "כניסה למצב בחינה"}
      </button>
    </form>
  );
}
