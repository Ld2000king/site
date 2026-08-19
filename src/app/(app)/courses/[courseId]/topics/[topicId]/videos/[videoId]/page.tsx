import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import VideoPlayer from "@/components/VideoPlayer";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ courseId: string; topicId: string; videoId: string }>;
}) {
  const { courseId, topicId, videoId } = await params;
  const video = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      topic: true,
      highlights: { orderBy: { timestampSec: "asc" } },
    },
  });

  if (!video || video.topicId !== topicId) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/courses/${courseId}/topics/${topicId}`}
          className="text-sm text-indigo-600 hover:underline"
        >
          → {video.topic.name}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{video.title}</h1>
      </div>

      <VideoPlayer
        videoId={video.id}
        src={`/api/files/${video.filePath}`}
        initialHighlights={video.highlights.map((h) => ({
          id: h.id,
          timestampSec: h.timestampSec,
          note: h.note,
        }))}
      />
    </div>
  );
}
