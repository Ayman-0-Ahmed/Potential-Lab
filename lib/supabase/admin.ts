import 'server-only';
import { createClient } from '@supabase/supabase-js';

// Uses the SECRET key. Bypasses the table lock. Server code only.
export function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SECRET_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } }
    );
}
