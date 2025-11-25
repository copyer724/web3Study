// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/supabase"; // 你的 Supabase 客户端
import { z } from "zod";

// ---- 1. 参数校验 ----
const RegisterBody = z.object({
  username: z
    .string()
    .min(3, "用户名至少 3 位")
    .max(20, "用户名最多 20 位")
    .regex(/^[a-zA-Z0-9_]+$/, "只能包含字母、数字、下划线"),
  password: z.string().min(6, "密码至少 6 位").max(64, "密码太长"),
});

export async function POST(req: NextRequest) {
  try {
    // ---- 2. 解析并校验 ----
    const body = RegisterBody.parse(await req.json());
    const { username, password } = body;

    console.log("body", username, password);

    // ---- 3. 用户名是否已存在 ----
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

    // ---- 4. 密码哈希 ----
    const hash = bcrypt.hashSync(password, 10);

    // ---- 5. 插入新用户 ----
    const { data, error } = await db
      .from("users")
      .insert({ username, password: hash })
      .select("id")
      .single();

    if (error) {
      console.log(error);
      // 其他数据库级错误
      return NextResponse.json(
        { code: 500, msg: "注册失败，请稍后重试" },
        { status: 500 }
      );
    }

    // ---- 6. 返回成功 ----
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
