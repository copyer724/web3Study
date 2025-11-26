import { NextResponse } from 'next/server'
import { sql } from '@/lib/db/supabase'

// 开放策略 = WITH CHECK (true) 或 USING (true) → 数据库不再拦任何行。
export async function ensurePolicy() {
  await sql`
    CREATE POLICY IF NOT EXISTS "全开放_users" ON users
    FOR ALL
    USING (true)
    WITH CHECK (true);
  `
}

// 删掉你之前建的“全开放”策略
async function dropPolicy() {
  await sql`
    DROP POLICY IF EXISTS "全开放_users" ON public.users;
  `
}

export async function GET() {
  await ensurePolicy()
  return NextResponse.json({ ok: true })
}