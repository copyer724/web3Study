/**
 * Token 存储工具
 * 使用 localStorage 存储 token
 */

const TOKEN_KEY = 'auth_token'

/**
 * 保存 token
 */
export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token)
  }
}

/**
 * 获取 token
 */
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY)
  }
  return null
}

/**
 * 移除 token
 */
export function removeToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY)
  }
}

/**
 * 检查是否有 token
 */
export function hasToken(): boolean {
  return getToken() !== null
}

