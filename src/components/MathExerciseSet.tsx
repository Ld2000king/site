"use client";

import { useCallback, useEffect, useState } from "react";

type Exercise = { question: string; answer: string; steps?: string[] };

export default function MathExerciseSet({ templateId }: { templateId: string }) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setRevealed(new Set());
    try {
      const res = await fetch(`/api/math/generate?templateId=${templateId}&count=5`);
      const data = await res.json();
      setExercises(data.exercises ?? []);
    } finally {
      setLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount
    load();
  }, [load]);

  function toggle(i: number) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <button
        onClick={load}
        disabled={loading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "טוען…" : "תרגילים חדשים"}
      </button>

      <ol className="space-y-4">
        {exercises.map((ex, i) => (
          <li key={i} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="mb-1 text-xs font-semibold text-slate-400">תרגיל {i + 1}</p>
            <p className="whitespace-pre-wrap text-lg text-slate-800" dir="ltr">
              {ex.question}
            </p>
            <button
              onClick={() => toggle(i)}
              className="mt-4 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              {revealed.has(i) ? "הסתרת פתרון" : "הצגת פתרון"}
            </button>
            {revealed.has(i) && (
              <div className="mt-3 space-y-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                {ex.steps?.map((step, si) => (
                  <p key={si} dir="ltr" className="text-emerald-800">
                    {step}
                  </p>
                ))}
                <p className="font-semibold" dir="ltr">
                  {ex.answer}
                </p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
