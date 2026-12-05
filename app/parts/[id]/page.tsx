import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function PartDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireUser();
    const { id } = await params;
    const db = createAdminClient();
    const { data: part } = await db
        .from('parts')
        .select('*')
        .eq('id', Number(id))
        .single();
    if (!part) notFound();
    
    const { data: stock } = await db
        .from('part_availability')
        .select('available')
        .eq('id', part.id)
        .single();
    return (
        <main className='mx-auto max-w-2xl p-6'>
            <h1 className='text-2xl font-bold'>{part.name}</h1>
            <p className='text-sm text-gray-500'>{part.category}</p>
            <p className='mt-4'>{part.description}</p>
            <p className='mt-4 font-medium'>
                Available: {stock?.available ?? 0} of {part.total_quantity}
            </p>
        </main>
    );
}
