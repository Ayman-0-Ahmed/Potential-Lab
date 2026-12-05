import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { localToIso } from '@/lib/time';

async function lendPart(formData: FormData) {
    'use server';
    await requireRole(['admin', 'instructor']);
    
    const partId = Number(formData.get('part_id'));
    const studentId = String(formData.get('student_id') ?? '');
    const qty = Number(formData.get('quantity') ?? 1);
    const due = localToIso(String(formData.get('due_at') ?? ''));
    
    if (!Number.isInteger(partId) || !studentId || !Number.isInteger(qty) ||
        qty < 1) {
        throw new Error('Invalid input');
    }

    const db = createAdminClient();
    const { error } = await db.rpc('checkout_part', {
        p_part_id: partId,
        p_student_id: studentId,
        p_qty: qty,
        p_due: due,
    });
    
    if (error) throw new Error(error.message);
    
    revalidatePath('/admin/loans');
    revalidatePath('/parts');
}

async function returnLoan(formData: FormData) {
    'use server';
    await requireRole(['admin', 'instructor']);
    
    const id = Number(formData.get('id'));
    if (!Number.isInteger(id)) throw new Error('Invalid input');
    
    const db = createAdminClient();
    const { error } = await db
        .from('checkouts')
        .update({ returned_at: new Date().toISOString() })
        .eq('id', id)
        .is('returned_at', null);
    
    if (error) throw new Error(error.message);
    
    revalidatePath('/admin/loans');
    revalidatePath('/parts');
}

export default async function LoansPage() {
    await requireRole(['admin', 'instructor']);
    
    const db = createAdminClient();
    const [partsRes, peopleRes, loansRes] = await Promise.all([
        db.from('parts').select('id, name').order('name'),
        db.from('profiles').select('id, full_name, role').order('full_name'),
        db
            .from('checkouts')
            .select('id, part_id, student_id, quantity, checked_out_at, due_at')
            .is('returned_at', null)
            .order('checked_out_at', { ascending: false }),
    ]);
    
    const parts = partsRes.data ?? [];
    const people = peopleRes.data ?? [];
    const loans = loansRes.data ?? [];

    const partName = new Map<number, string>(parts.map((p): [number, string] => [p.id, p.name]));
    const personName = new Map<string, string>(people.map((p): [string, string] => [p.id, p.full_name]));

    const students = people.filter((p) => p.role === 'student');
    return (
        <main className='mx-auto max-w-4xl space-y-8 p-6'>
            <section>
                <h1 className='mb-3 text-2xl font-bold'>Lend a part</h1>
                <form action={lendPart} className='grid gap-3 sm:grid-cols-5'>
                    <select name='part_id' required className='rounded border p-2'>
                        {parts.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                    <select name='student_id' required className='rounded border p-2'>
                        {students.map((s) => (
                            <option key={s.id} value={s.id}>{s.full_name || s.id}</option>
                        ))}
                    </select>
                    <input name='quantity' type='number' min='1' defaultValue='1'
                        className='rounded border p-2' />
                    <input name='due_at' type='datetime-local' className='rounded border p-2' />
                    <button type='submit' className='rounded bg-black px-4 py-2 textwhite'>Lend</button>
                </form>
            </section>
            <section>
                <h2 className='mb-3 text-xl font-semibold'>Currently out</h2>
                <table className='w-full text-left text-sm'>
                    <thead>
                        <tr><th>Part</th><th>Student</th><th>Qty</th><th>Due</th><th>
                        </th></tr>
                    </thead>
                    <tbody>
                        {loans.map((l) => (
                            <tr key={l.id} className='border-t'>
                                <td>{partName.get(l.part_id)}</td>
                                <td>{personName.get(l.student_id)}</td>
                                <td>{l.quantity}</td>
                                <td>{l.due_at ? new Date(l.due_at).toLocaleString() : '-'}
                                </td>
                                <td>
                                    <form action={returnLoan}>
                                        <input type='hidden' name='id' value={l.id} />
                                        <button type='submit' className='underline'>Mark
                                            returned</button>
                                    </form>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </main>
    );
}
