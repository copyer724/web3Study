import { NextResponse } from 'next/server'
import { cookies } from "next/headers";
import type { NextRequest } from 'next/server'
import { verify } from '@/lib/auth/jwt'
import { USER_ID_HEADER } from '@/lib/auth/server'
import { AUTH_KEY } from '@/config'

/* 白名单 */
const PUBLIC = ['/api/article/list', '/api/article/detail', '/api/category']

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname
  /** 拦截 page handler 请求 */
  if (pathname.startsWith('/api/')) {
    if (PUBLIC.includes(pathname)) {
      return NextResponse.next()
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_KEY)?.value;
   
    if (!token) {
      return NextResponse.json(
        { code: 401, msg: '未授权，请先登录' },
        { status: 401 }
      )
    }

    try {
      const decoded = await verify(token)
      const requestHeaders = new Headers(req.headers)
      requestHeaders.set(USER_ID_HEADER, decoded.uid)
      
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      })
    } catch (error: any) {
      console.error('Token 验证失败:', error.name, error.message)
      return NextResponse.json(
        { 
          code: 401, 
          msg: error.code === 'ERR_JWT_EXPIRED' || error.name === 'JWTExpired'
            ? 'Token 已过期，请重新登录' 
            : 'Token 无效，请重新登录'
        },
        { status: 401 }
      )
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
