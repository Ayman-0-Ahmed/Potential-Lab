import { requireUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

type LoanRow = {
    id: number;
    quantity: number;
    checked_out_at: string;
    due_at: string | null;
    returned_at: string | null;
    parts: { name: string } | null;
};

export default async function MyLoansPage() {
    // The id comes from the login session, never from the URL or a form.
    const user = await requireUser();
    const db = createAdminClient();
    const { data } = await db
        .from('checkouts')
        .select('id, quantity, checked_out_at, due_at, returned_at, parts(name)')
        .eq('student_id', user.id)
        .order('checked_out_at', { ascending: false });
    const loans = (data ?? []) as unknown as LoanRow[];
    
    return (
        <main className='mx-auto max-w-3xl p-6'>
            <h1 className='mb-4 text-2xl font-bold'>My loans</h1>
            <ul className='space-y-2'>
                {loans.map((l) => (
                    <li key={l.id} className='rounded border p-3'>
                        {l.parts?.name} x {l.quantity}{' '}
                        <span className='text-sm text-gray-500'>
                            {l.returned_at ? 'returned' : l.due_at ? `due ${new
                                Date(l.due_at).toLocaleDateString()}` : 'out'}
                        </span>
                    </li>
                ))}
            </ul>
        </main>
    );
}