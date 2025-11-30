import { http } from './http'
import { LoginFormType, RegisterFormType } from '../utils/zodSchema'

// API 响应类型
export interface ApiResponse<T = any> {
  code: number
  msg?: string
  data?: T
}

// 登录响应数据类型
export interface LoginResponseData {
  id: number
  username: string
  token: string
}

// 注册响应数据类型
export interface RegisterResponseData {
  uid: number
}

// 用户信息响应数据类型
export interface UserInfoResponseData {
  id: number
  username: string
  nickname: string | null
  createdAt: string
}

export interface Category {
  id: number
  name: string
  order: number
  createdAt: string
  updatedAt: string
}

export const API = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    getUserInfo: '/api/auth/getUserInfo',
  },
  article: {
    list: '/api/article/list',
    create: '/api/article/create',
    update: '/api/article/update',
    delete: '/api/article/delete',
  },
  category: {
    path: '/api/category',
  },
} as const

/** promise 类型包装 */
async function apiCall<T>(promise: Promise<Response>): Promise<ApiResponse<T>> {
  const result = await promise
  return result as unknown as ApiResponse<T>
}

export const authApi = {
  /** 注册 */
  register: (data: RegisterFormType): Promise<ApiResponse<RegisterResponseData>> => {
    return apiCall(http.post(API.auth.register, { 
      body: data
    }))
  },
  /** 登录 */
  login: (data: LoginFormType): Promise<ApiResponse<LoginResponseData>> => {
    return apiCall(http.post(API.auth.login, { 
      body: data,
    }))
  },
  /** 获取用户信息 */
  getUserInfo: (): Promise<ApiResponse<UserInfoResponseData>> => {
    return apiCall(http.get(API.auth.getUserInfo))
  },
}


export interface Tag {
  id: number
  name: string
  order: number
  created_at: string
  updated_at: string
  articleCount: number
}

export const categoryApi = {
  /** 添加标签 */
  add: (name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.post(API.category.path, {
      body: { name }
    }))
  },
  /** 更新标签 */
  update: (id: number, name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.put(API.category.path, {
      body: { id, name }
    }))
  },
  /** 删除标签 */
  delete: (params: { id?: number; name?: string }): Promise<ApiResponse<void>> => {
    const queryParams = new URLSearchParams()
    if (params.id) queryParams.append('id', params.id.toString())
    if (params.name) queryParams.append('name', params.name)
    return apiCall(http.delete(`${API.category.path}?${queryParams.toString()}`))
  },
}