import { prisma } from "@/lib/db";
import ExamBuilder from "@/components/ExamBuilder";

export default async function ExamsPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      topics: {
        orderBy: { createdAt: "asc" },
        include: { questions: { select: { difficulty: true } } },
      },
    },
  });

  const recentExams = await prisma.practiceExam.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const courseData = courses.map((course) => ({
    id: course.id,
    name: course.name,
    topics: course.topics.map((topic) => {
      const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
      for (const q of topic.questions) {
        if (q.difficulty in counts) counts[q.difficulty as keyof typeof counts]++;
      }
      return { id: topic.id, name: topic.name, counts };
    }),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">מבחני תרגול</h1>
        <p className="mt-1 text-sm text-slate-500">
          בונים מבחן חדש על ידי הגרלה אקראית מתוך בנק השאלות שהעליתם ממבחני עבר, לפי
          נושאים ורמת קושי.
        </p>
      </div>

      <ExamBuilder courses={courseData} />

      {recentExams.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-700">מבחנים אחרונים</h2>
          <ul className="space-y-2">
            {recentExams.map((exam) => (
              <li key={exam.id}>
                <a
                  href={`/exams/${exam.id}`}
                  className="block rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
                >
                  {exam.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
