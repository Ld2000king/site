import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PrintExamPaper from "@/components/PrintExamPaper";

export default async function ExamModePaperPage({
  params,
}: {
  params: Promise<{ courseId: string; paperId: string }>;
}) {
  const { courseId, paperId } = await params;
  const paper = await prisma.examModePaper.findUnique({ where: { id: paperId } });
  if (!paper || paper.courseId !== courseId) notFound();

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) notFound();

  const questionIds: string[] = JSON.parse(paper.questionIds);
  const questions = await prisma.pastExamQuestion.findMany({
    where: { id: { in: questionIds } },
    include: { pastExam: true },
  });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const ordered = questionIds
    .map((id) => byId.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <PrintExamPaper
      courseId={courseId}
      courseName={course.name}
      paperTitle={paper.title}
      questions={ordered.map((q) => ({
        id: q.id,
        number: q.number,
        text: q.text,
        answer: q.answer,
        imagePath: q.imagePath,
        sourceLabel: [
          q.pastExam.title,
          q.pastExam.year ? String(q.pastExam.year) : null,
          q.pastExam.session ? `מועד ${q.pastExam.session}` : null,
          q.pastExam.semester ? `סמסטר ${q.pastExam.semester}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
      }))}
    />
  );
}
