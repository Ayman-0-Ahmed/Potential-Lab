import Calendar, { type CalEvent } from '@/components/calendar';
import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

type SessionRow = {
    id: number;
    starts_at: string;
    ends_at: string;
    classes: { title: string } | null;
};

type EventRow = {
    id: number; title: string; starts_at: string; ends_at:
        string | null
};

export default async function SchedulePage() {
    await requireUser();
    const db = createAdminClient();
    const [sessionsRes, eventsRes] = await Promise.all([
        db.from('class_sessions').select('id, starts_at, ends_at, classes(title)'),
        db.from('events').select('id, title, starts_at, ends_at'),
    ]);
    
    const sessions = (sessionsRes.data ?? []) as unknown as SessionRow[];
    const events = (eventsRes.data ?? []) as unknown as EventRow[];
    const items: CalEvent[] = [
        ...sessions.map((s) => ({
            id: `s${s.id}`,
            title: s.classes?.title ?? 'Class',
            start: s.starts_at,
            end: s.ends_at,
        })),
        ...events.map((e) => ({
            id: `e${e.id}`,
            title: e.title,
            start: e.starts_at,
            end: e.ends_at ?? undefined,
        })),
    ];
    return (
        <main className='mx-auto max-w-5xl p-6'>
            <h1 className='mb-4 text-2xl font-bold'>Schedule</h1>
            <Calendar events={items} />
        </main>
    );
}
