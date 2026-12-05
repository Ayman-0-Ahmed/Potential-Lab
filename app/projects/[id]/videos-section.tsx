import { createAdminClient } from '@/lib/supabase/admin';
import { youtubeId } from '@/lib/youtube';

type VideoRow = { id: number; title: string; url: string };

export default async function VideosSection({ projectId }: { projectId: number }) {
  const db = createAdminClient();
  const { data } = await db
    .from('videos')
    .select('id, title, url')
    .eq('project_id', projectId)
    .order('created_at');
  const videos = (data ?? []) as VideoRow[];

  if (videos.length === 0) {
    return <p className='text-sm text-gray-500'>No videos yet.</p>;
  }

  return (
    <div className='space-y-6'>
      {videos.map((v) => {
        const vid = youtubeId(v.url);
        if (!vid) return null;
        return (
          <div key={v.id}>
            <h3 className='mb-2 font-medium'>{v.title}</h3>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${vid}`}
              title={v.title}
              className='aspect-video w-full rounded-lg'
              allowFullScreen
            />
          </div>
        );
      })}
    </div>
  );
}