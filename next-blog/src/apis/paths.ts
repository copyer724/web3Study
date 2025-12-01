/**
 * @file 用于 swr 缓存的路径定义（干脆全部抽离）
 */

export const ApiPaths = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    getUserInfo: '/api/auth/getUserInfo',
  },
  article: {
    path: '/api/article',
    create: '/api/article/create',
  },
  category: {
    path: '/api/category',
  },
} as const