import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db/supabase";
import { registerSchema, z } from '@/lib/utils/zodSchema'


export async function POST(req: NextRequest) {
  try {
    // ---- 1. 解析并校验 ----
    const body = registerSchema.parse(await req.json());
    const { username, password } = body;

    // ---- 2. 用户名是否已存在 ----
    const { data: exist } = await db
      .from("users")
      .select("id")
      .eq("username", username)
      .single();

    if (exist) {
      return NextResponse.json(
        { code: 409, msg: "用户名已存在" },
        { status: 409 }
      );
    }

    // ---- 3. 密码哈希 ----
    const hash = bcrypt.hashSync(password, 10);

    // ---- 4. 插入新用户 ----
    const { data, error } = await db
      .from("users")
      .insert({ username, password: hash })
      .select("id")
      .single();

    if (error) {
      // 其他数据库级错误
      return NextResponse.json(
        { code: 500, msg: "注册失败，请稍后重试" },
        { status: 500 }
      );
    }

    // ---- 5. 返回成功 ----
    return NextResponse.json({ code: 0, uid: data.id });
  } catch (err: any) {
    // zod 校验失败
    if (err instanceof z.ZodError) {
      console.error(err);
      return NextResponse.json(
        { code: 400, msg: "参数校验失败" },
        { status: 400 }
      );
    }
    // 未知异常
    return NextResponse.json(
      { code: 500, msg: "服务器内部错误" },
      { status: 500 }
    );
  }
}
