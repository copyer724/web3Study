import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db/supabase'
import { loginSchema, z } from '@/lib/utils/zodSchema'
import { sign } from '@/lib/auth/jwt'

export async function POST(req: NextRequest) {
  try {
    // ---- 1. 解析并校验 ----
    const body = loginSchema.parse(await req.json());
    const { username, password } = body;

    // ---- 2. 查询用户 ----
    const { data: user, error } = await db
      .from('users')
      .select('id, username, password')
      .eq('username', username)
      .single()

    if (error || !user) {
      return NextResponse.json(
        { code: 401, msg: '账号密码错误' },
        { status: 401 }
      )
    }

    // ---- 3. 验证密码 ----
    const isPasswordValid = bcrypt.compareSync(password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        { code: 401, msg: '账号密码错误' },
        { status: 401 }
      )
    }

    // ---- 4. 生成 JWT token ----
    const token = await sign(user.id.toString())

    // ---- 5. 返回成功（不返回密码等敏感信息）----
    return NextResponse.json({
      code: 0,
      data: {
        id: user.id,
        username: user.username,
        token,
      }
    })
  } catch (err: any) {
    // zod 校验失败
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { code: 400, msg: '参数校验失败' },
        { status: 400 }
      )
    }
    // 未知异常
    console.error('登录错误:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}