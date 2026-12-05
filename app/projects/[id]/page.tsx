import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import PartsSection from './parts-section';
import VideosSection from './videos-section';

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) notFound();

  const db = createAdminClient();
  const { data: project } = await db
    .from('projects')
    .select('id, title, summary, content_md, difficulty, build_time, cover_image_url')
    .eq('id', projectId)
    .single();
  if (!project) notFound();

  return (
    <main className='mx-auto max-w-4xl space-y-8 p-6'>
      <header className='space-y-3'>
        {project.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.cover_image_url}
            alt={project.title}
            className='aspect-video w-full rounded-lg object-cover'
          />
        )}
        <h1 className='text-3xl font-bold'>{project.title}</h1>
        <div className='flex flex-wrap gap-2 text-sm'>
          {project.difficulty && (
            <span className='rounded-full border px-3 py-1'>{project.difficulty}</span>
          )}
          {project.build_time && (
            <span className='rounded-full border px-3 py-1'>{project.build_time}</span>
          )}
        </div>
        {project.summary && (
          <p className='text-lg text-gray-600 dark:text-gray-300'>{project.summary}</p>
        )}
      </header>

      {project.content_md && (
        <article className='prose max-w-none dark:prose-invert'>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.content_md}</ReactMarkdown>
        </article>
      )}

      <section>
        <h2 className='mb-3 text-xl font-semibold'>Parts needed</h2>
        <PartsSection projectId={projectId} />
      </section>

      <section>
        <h2 className='mb-3 text-xl font-semibold'>Videos</h2>
        <VideosSection projectId={projectId} />
      </section>
    </main>
  );
}