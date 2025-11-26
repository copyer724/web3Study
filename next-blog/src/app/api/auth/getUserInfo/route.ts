import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db/supabase'
import { requireUserId } from '@/lib/auth/server'

export async function GET(req: NextRequest) {
  try {
    // ---- 1. 从 headers 中获取用户 ----
    let userId: string
    try {
      userId = requireUserId(req)
    } catch {
      return NextResponse.json(
        { code: 401, msg: '未授权，请先登录' },
        { status: 401 }
      )
    }

    // ---- 2. 查询用户信息----
    const { data: user, error } = await db
      .from('users')
      .select('id, username, nickname, created_at')
      .eq('id', userId)
      .single()

    if (error || !user) {
      return NextResponse.json(
        { code: 404, msg: '用户不存在' },
        { status: 404 }
      )
    }

    // ---- 4. 返回用户信息 ----
    return NextResponse.json({
      code: 0,
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname || null,
        createdAt: user.created_at,
      }
    })
  } catch (err: any) {
    console.error('获取用户信息错误:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}

