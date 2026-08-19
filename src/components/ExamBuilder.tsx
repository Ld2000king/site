"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Counts = { EASY: number; MEDIUM: number; HARD: number };
type Topic = { id: string; name: string; counts: Counts };
type Course = { id: string; name: string; topics: Topic[] };

const DIFFICULTY_LABELS: Record<keyof Counts, string> = {
  EASY: "קל",
  MEDIUM: "בינוני",
  HARD: "קשה",
};

export default function ExamBuilder({ courses }: { courses: Course[] }) {
  const router = useRouter();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [title, setTitle] = useState("מבחן תרגול");
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const course = useMemo(() => courses.find((c) => c.id === courseId), [courses, courseId]);

  function key(topicId: string, difficulty: string) {
    return `${topicId}::${difficulty}`;
  }

  function updateCount(topicId: string, difficulty: string, value: number) {
    setSelections((prev) => ({ ...prev, [key(topicId, difficulty)]: value }));
  }

  const totalSelected = Object.values(selections).reduce((a, b) => a + b, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setLoading(true);
    setError(null);

    const payload = Object.entries(selections)
      .filter(([, count]) => count > 0)
      .map(([k, count]) => {
        const [topicId, difficulty] = k.split("::");
        return { topicId, difficulty, count };
      });

    if (payload.length === 0) {
      setError("בחרו לפחות שאלה אחת");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/exams/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id, title, selections: payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "שגיאה ביצירת המבחן");
        setLoading(false);
        return;
      }
      if (data.shortfalls?.length) {
        alert("שימו לב, לא היו מספיק שאלות עבור:\n" + data.shortfalls.join("\n"));
      }
      router.push(`/exams/${data.id}`);
    } catch {
      setError("שגיאת רשת");
      setLoading(false);
    }
  }

  if (courses.length === 0) {
    return <p className="text-slate-500">קודם צריך להוסיף קורס ושאלות לבנק.</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">קורס</label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">שם המבחן</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {course && course.topics.length === 0 && (
        <p className="text-sm text-slate-500">אין עדיין נושאים בקורס הזה.</p>
      )}

      {course && course.topics.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-right text-slate-500">
                <th className="py-2 font-medium">נושא</th>
                {(["EASY", "MEDIUM", "HARD"] as const).map((d) => (
                  <th key={d} className="py-2 font-medium">
                    {DIFFICULTY_LABELS[d]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {course.topics.map((topic) => (
                <tr key={topic.id} className="border-b border-slate-100">
                  <td className="py-2 pl-2 font-medium text-slate-800">{topic.name}</td>
                  {(["EASY", "MEDIUM", "HARD"] as const).map((d) => {
                    const available = topic.counts[d];
                    return (
                      <td key={d} className="py-2 pl-2">
                        <input
                          type="number"
                          min={0}
                          max={available}
                          disabled={available === 0}
                          value={selections[key(topic.id, d)] ?? 0}
                          onChange={(e) =>
                            updateCount(topic.id, d, Math.max(0, Number(e.target.value)))
                          }
                          className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm disabled:bg-slate-50 disabled:text-slate-300"
                        />
                        <span className="mr-1 text-xs text-slate-400">/{available}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">סה״כ שאלות נבחרות: {totalSelected}</span>
        <button
          type="submit"
          disabled={loading || totalSelected === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "יוצר מבחן…" : "יצירת מבחן"}
        </button>
      </div>
    </form>
  );
}
