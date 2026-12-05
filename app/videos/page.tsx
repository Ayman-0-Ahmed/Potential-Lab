import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { youtubeId } from '@/lib/youtube';

export default async function VideosPage() {
    await requireUser();
    
    const db = createAdminClient();
    const { data: videos } = await db
        .from('videos')
        .select('id, title, url')
        .order('created_at', { ascending: false });

    return (
        <main className='mx-auto max-w-4xl space-y-8 p-6'>
            <h1 className='text-2xl font-bold'>Videos</h1>
            {(videos ?? []).map((v) => {
                const id = youtubeId(v.url);
                return (
                    <section key={v.id}>
                        <h2 className='mb-2 text-lg font-semibold'>{v.title}</h2>
                        {id ? (
                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${id}`}
                                title={v.title}
                                className='aspect-video w-full rounded'
                                allowFullScreen
                            />
                        ) : (
                            <p className='text-sm text-red-600'>Invalid video link</p>
                        )}
                    </section>
                );
            })}
        </main>
    );
}