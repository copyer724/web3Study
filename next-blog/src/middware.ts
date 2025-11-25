import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verify } from '@/lib/jwt'

/* 白名单 */
const PUBLIC = ['/api/auth/register', '/api/auth/login', '/api/article/list']

export function middleware(req: NextRequest) {
  console.log(`中间件拦截了请求: ${req.nextUrl.pathname}`)
  if (PUBLIC.includes(req.nextUrl.pathname)) return NextResponse.next()

  const token = req.cookies.get('token')?.value
  if (!token) return NextResponse.redirect(new URL('/login', req.url))

  try {
    verify(token)
    return NextResponse.next()
  } catch {
    return NextResponse.redirect(new URL('/login', req.url))
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}


/***
 * 中间件是客户端运行？还是服务端运行？  =====> 服务端
 * 客户端发送的请求，中间件能拦截吗？    =====> 能，但是只能命中一次
 */