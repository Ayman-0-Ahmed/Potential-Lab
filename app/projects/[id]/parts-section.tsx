import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';

type BomRow = { quantity_needed: number; parts: { id: number; name: string } | null };

export default async function PartsSection({ projectId }: { projectId: number }) {
  const db = createAdminClient();
  const { data } = await db
    .from('project_parts')
    .select('quantity_needed, parts(id, name)')
    .eq('project_id', projectId);

  const rows = ((data ?? []) as unknown as BomRow[]).flatMap((r) =>
    r.parts ? [{ qty: r.quantity_needed, id: r.parts.id, name: r.parts.name }] : []
  );

  let available = new Map<number, number>();
  if (rows.length > 0) {
    const { data: stock } = await db
      .from('part_availability')
      .select('id, available')
      .in('id', rows.map((r) => r.id));
    available = new Map<number, number>(
      (stock ?? []).map((s: { id: number; available: number }): [number, number] => [s.id, s.available])
    );
  }

  if (rows.length === 0) {
    return <p className='text-sm text-gray-500'>No parts listed for this project yet.</p>;
  }

  return (
    <ul className='grid gap-3 sm:grid-cols-2'>
      {rows.map((r) => {
        const left = available.get(r.id) ?? 0;
        const enough = left >= r.qty;
        return (
          <li key={r.id} className='flex items-center justify-between rounded-lg border p-3'>
            <Link href={`/parts/${r.id}`} className='font-medium underline'>
              {r.name}
            </Link>
            <span className='text-sm'>
              x {r.qty}
              <span className={enough ? 'ml-2 text-green-600' : 'ml-2 text-red-600'}>
                {enough ? 'in stock' : `only ${left} left`}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}