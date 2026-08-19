"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

type PaperQuestion = {
  id: string;
  number: number;
  text: string;
  answer: string | null;
  imagePath: string | null;
  sourceLabel: string;
};

export default function PrintExamPaper({
  courseId,
  courseName,
  paperTitle,
  questions,
}: {
  courseId: string;
  courseName: string;
  paperTitle: string;
  questions: PaperQuestion[];
}) {
  const [showAnswers, setShowAnswers] = useState(false);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/courses/${courseId}/past-exams`}
            className="text-sm text-indigo-600 hover:underline"
          >
            → מבחני עבר
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">{paperTitle}</h1>
          <p className="mt-1 text-sm text-slate-500">{questions.length} שאלות</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAnswers((v) => !v)}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            {showAnswers ? "הסתרת פתרונות" : "הצגת כל הפתרונות"}
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            הדפסה / שמירה כ-PDF
          </button>
        </div>
      </div>

      <div className="mb-6 hidden border-b border-slate-300 pb-4 print:block">
        <h1 className="text-xl font-bold">{courseName}</h1>
        <p className="text-sm">{paperTitle}</p>
      </div>

      <ol className="space-y-5">
        {questions.map((q) => (
          <li
            key={q.id}
            className="print-avoid-break rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 print:rounded-none print:p-0 print:shadow-none print:ring-0"
          >
            <p className="mb-2 font-semibold text-slate-900">שאלה {q.number}</p>
            <p className="whitespace-pre-wrap text-slate-800">{q.text}</p>
            {q.imagePath && (
              <div className="relative mt-3 h-64 w-full max-w-lg">
                <Image
                  src={`/api/files/${q.imagePath}`}
                  alt={`תמונת שאלה ${q.number}`}
                  fill
                  className="rounded-lg object-contain print:rounded-none"
                  unoptimized
                />
              </div>
            )}
            <p className="no-print mt-2 text-xs text-slate-400">מקור: {q.sourceLabel}</p>
            {showAnswers && q.answer && (
              <p className="no-print mt-3 whitespace-pre-wrap rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                {q.answer}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
