import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import ExamQuestionList from "@/components/ExamQuestionList";

export default async function ExamPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  const exam = await prisma.practiceExam.findUnique({ where: { id: examId } });
  if (!exam) notFound();

  const questionIds: string[] = JSON.parse(exam.questionIds);
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: { topic: true },
  });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const ordered = questionIds.map((id) => byId.get(id)).filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/exams" className="text-sm text-indigo-600 hover:underline">
          → מבחני תרגול
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{exam.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{ordered.length} שאלות</p>
      </div>

      <ExamQuestionList
        questions={ordered.map((q, i) => ({
          index: i + 1,
          id: q.id,
          text: q.text,
          answer: q.answer,
          difficulty: q.difficulty,
          source: q.source,
          topicName: q.topic.name,
          imagePath: q.imagePath,
        }))}
      />
    </div>
  );
}
