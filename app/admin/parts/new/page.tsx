import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

async function createPart(formData: FormData) {
    'use server';
    // Always re-check inside the action: it can be called directly.
    await requireRole(['admin', 'instructor']);
    
    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const quantity = Number(formData.get('quantity') ?? 0);
    if (!name || !Number.isInteger(quantity) || quantity < 0) {
        throw new Error('Invalid input');
    }

    const db = createAdminClient();
    const { error } = await db.from('parts').insert({
        name,
        category: category || null,
        description: description || null,
        total_quantity: quantity,
    });
    
    if (error) throw new Error(error.message);

    revalidatePath('/parts');
    redirect('/parts');
}

export default async function NewPartPage() {
    await requireRole(['admin', 'instructor']);
    
    return (
        <main className='mx-auto max-w-xl p-6'>
            <h1 className='mb-4 text-2xl font-bold'>Add part</h1>
            <form action={createPart} className='space-y-3'>
                <input name='name' placeholder='Name' required className='w-full rounded border p-2' />
                <input name='category' placeholder='Category' className='w-full rounded border p-2' />
                <textarea name='description' placeholder='Description' className='wfull rounded border p-2' />
                <input name='quantity' type='number' min='0' defaultValue='1'
                    className='w-full rounded border p-2' />
                <button type='submit' className='rounded bg-black px-4 py-2 textwhite'>
                    Save
                </button>
            </form>
        </main>
    );
}
