import { createClient } from "@supabase/supabase-js";
import postgres from 'postgres'


export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE!,
  { auth: { persistSession: false } }
);

export const sql = postgres(process.env.DATABASE_URL!, {
  ssl: 'require',          
  max: 1,              // 开发时保持 1 条连接（可选）
})