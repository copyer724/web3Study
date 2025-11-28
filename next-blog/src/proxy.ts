import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verify } from '@/lib/auth/jwt'
import { USER_ID_HEADER } from '@/lib/auth/server'

/* 白名单 */
const PUBLIC = ['/api/auth/register', '/api/auth/login', '/api/article/list', '/api/article/detail']

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname

  if (pathname.startsWith('/api/')) {
    if (PUBLIC.includes(pathname)) {
      return NextResponse.next()
    }

    // HTTP headers 不区分大小写，但统一使用小写
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization')
    const token = authHeader?.replace(/^Bearer\s+/i, '')
    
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
      // 输出详细错误信息，方便调试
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


/***
 * 中间件是客户端运行？还是服务端运行？  =====> 服务端
 * 客户端发送的请求，中间件能拦截吗？    =====> 能，但是只能命中一次
 */