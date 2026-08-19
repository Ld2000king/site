"use client";

import { useState } from "react";
import Image from "next/image";

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "קל",
  MEDIUM: "בינוני",
  HARD: "קשה",
};

type ExamQuestion = {
  index: number;
  id: string;
  text: string;
  answer: string;
  difficulty: string;
  source: string | null;
  topicName: string;
  imagePath: string | null;
};

export default function ExamQuestionList({ questions }: { questions: ExamQuestion[] }) {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <ol className="space-y-4">
      {questions.map((q) => (
        <li key={q.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-600">שאלה {q.index}</span>
            <span>·</span>
            <span>{q.topicName}</span>
            <span>·</span>
            <span>{DIFFICULTY_LABELS[q.difficulty] ?? q.difficulty}</span>
            {q.source && (
              <>
                <span>·</span>
                <span>מקור: {q.source}</span>
              </>
            )}
          </div>
          <p className="whitespace-pre-wrap text-slate-800">{q.text}</p>
          {q.imagePath && (
            <div className="relative mt-3 h-64 w-full max-w-md">
              <Image
                src={`/api/files/${q.imagePath}`}
                alt="תמונת שאלה"
                fill
                className="rounded-lg object-contain"
                unoptimized
              />
            </div>
          )}
          <button
            onClick={() => toggle(q.id)}
            className="mt-4 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            {revealed.has(q.id) ? "הסתרת תשובה" : "הצגת תשובה"}
          </button>
          {revealed.has(q.id) && (
            <p className="mt-3 whitespace-pre-wrap rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
              {q.answer}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
