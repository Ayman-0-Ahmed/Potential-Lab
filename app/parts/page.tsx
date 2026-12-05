import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function PartsPage() {
    await requireUser();
    const db = createAdminClient();
    const { data: parts, error } = await db
        .from('part_availability')
        .select('id, name, total_quantity, available')
        .order('name');
    
    if (error) throw new Error(error.message);
    return (
      <main className='mx-auto max-w-4xl p-6'>
        <h1 className='mb-4 text-2xl font-bold'>Parts</h1>
        <ul className='space-y-2'>
          {parts?.map((p) => (
            <li key={p.id} className='rounded border p-3'>
              <Link href={`/parts/${p.id}`} className='font-medium underline'>
                {p.name}
              </Link>
              <span className='ml-3 text-sm'>
                {p.available} of {p.total_quantity} available
              </span>
            </li>
          ))}
        </ul>
      </main>
    );
}
