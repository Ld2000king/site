"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PastExamQuestionForm({
  pastExamId,
  nextNumber,
}: {
  pastExamId: string;
  nextNumber: number;
}) {
  const router = useRouter();
  const [number, setNumber] = useState(String(nextNumber));
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !number) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("number", number);
      form.append("text", text.trim());
      form.append("answer", answer.trim());
      if (image) form.append("image", image);
      const res = await fetch(`/api/past-exams/${pastExamId}/questions`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "שגיאה בשמירה");
        return;
      }
      setNumber(String(Number(number) + 1));
      setText("");
      setAnswer("");
      setImage(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <div className="w-24">
          <label className="mb-1 block text-xs font-medium text-slate-500">מספר שאלה</label>
          <input
            type="number"
            min={1}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">תמונה (אופציונלי)</label>
          <input
            key={image ? "has-file" : "no-file"}
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm file:ml-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm"
          />
        </div>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="נוסח השאלה"
        rows={2}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="פתרון (אופציונלי)"
        rows={2}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
      <button
        type="submit"
        disabled={loading || !text.trim() || !number}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "שומר…" : "הוספת שאלה"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
