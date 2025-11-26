/**
 * 服务端认证工具
 */

import { NextRequest } from 'next/server'

export const USER_ID_HEADER = 'x-user-id'

/**
 * 从请求中获取用户 ID（中间件已验证 token 并设置）
 * 只能在 API 路由中使用，且该路由必须经过中间件验证
 */
export function getUserId(req: NextRequest): string | null {
  return req.headers.get(USER_ID_HEADER)
}

/**
 * 从请求中获取用户 ID，如果不存在则抛出错误
 */
export function requireUserId(req: NextRequest): string {
  const userId = getUserId(req)
  if (!userId) {
    throw new Error('未授权，请先登录')
  }
  return userId
}

