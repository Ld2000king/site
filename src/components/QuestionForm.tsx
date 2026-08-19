"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DIFFICULTIES = [
  { value: "EASY", label: "קל" },
  { value: "MEDIUM", label: "בינוני" },
  { value: "HARD", label: "קשה" },
];

export default function QuestionForm({ topicId }: { topicId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [source, setSource] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !answer.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("topicId", topicId);
      form.append("text", text.trim());
      form.append("answer", answer.trim());
      form.append("difficulty", difficulty);
      form.append("source", source.trim());
      if (image) form.append("image", image);
      const res = await fetch("/api/questions", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "שגיאה בשמירה");
        return;
      }
      setText("");
      setAnswer("");
      setSource("");
      setImage(null);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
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
        placeholder="פתרון / תשובה"
        rows={2}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
      <div className="flex flex-wrap gap-2">
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          {DIFFICULTIES.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
        <input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="מקור (למשל: מועד א׳ תשפ״ד)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="file"
          accept="image/png,image/jpeg"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm file:ml-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={loading || !text.trim() || !answer.trim()}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "שומר…" : "הוספת שאלה לבנק"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
