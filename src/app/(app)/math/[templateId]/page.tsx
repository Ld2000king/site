import { notFound } from "next/navigation";
import Link from "next/link";
import { getTemplate } from "@/lib/math/templates";
import MathExerciseSet from "@/components/MathExerciseSet";

export default async function MathTemplatePage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/math" className="text-sm text-indigo-600 hover:underline">
          → תרגילי מתמטיקה
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{template.label}</h1>
        <p className="mt-1 text-sm text-slate-500">{template.description}</p>
      </div>

      <MathExerciseSet templateId={template.id} />
    </div>
  );
}
