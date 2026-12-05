import { NextResponse, connection } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  // Forces this to run at request time instead of once at build time.
  await connection();
  const db = createAdminClient();
  const { error } = await db.from('profiles').select('id').limit(1);
  return NextResponse.json({ ok: !error });
}