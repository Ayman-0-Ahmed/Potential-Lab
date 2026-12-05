import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export type Role = 'admin' | 'instructor' | 'student';

export type CurrentUser = { id: string; full_name: string; role: Role };

export async function getCurrentUser(): Promise<CurrentUser | null> {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    
    const db = createAdminClient();
    const { data: profile } = await db
        .from('profiles')
        .select('id, full_name, role')
        .eq('id', data.user.id)
        .single();
        return (profile as CurrentUser | null) ?? null;
}

export async function requireUser(): Promise<CurrentUser> {
    const user = await getCurrentUser();
    if (!user) redirect('/auth/login');
    return user;
}

export async function requireRole(allowed: Role[]): Promise<CurrentUser> {
    const user = await requireUser();
    if (!allowed.includes(user.role)) redirect('/');
    return user;
}
