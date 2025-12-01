/**
 * @file 用于客户端请求的 API 操作
 */

import { apiCall } from './helpers/apiCall'
import { http } from './helpers/http'
import { 
  ApiResponse, 
  Category, 
  Tag,
  Article,
  CreateArticleData,
  UpdateArticleData,
  LoginResponseData, 
  RegisterResponseData, 
  UserInfoResponseData 
} from './types'
import { LoginFormType, RegisterFormType } from '@/lib/zodSchema'
import { ApiPaths } from './paths'

export const authApi = {
  /** 注册 */
  register: (data: RegisterFormType): Promise<ApiResponse<RegisterResponseData>> => {
    return apiCall(http.post(ApiPaths.auth.register, { 
      body: data
    }))
  },
  /** 登录 */
  login: (data: LoginFormType): Promise<ApiResponse<LoginResponseData>> => {
    return apiCall(http.post(ApiPaths.auth.login, { 
      body: data,
    }))
  },
  /** 获取用户信息 */
  getUserInfo: (): Promise<ApiResponse<UserInfoResponseData>> => {
    return apiCall(http.get(ApiPaths.auth.getUserInfo))
  },
}


export const categoryApi = {
  /** 获取分类列表 */
  list: (): Promise<ApiResponse<Category[]>> => {
    return apiCall(http.get(ApiPaths.category.path))
  },
  /** 添加标签 */
  add: (name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.post(ApiPaths.category.path, {
      body: { name }
    }))
  },
  /** 更新标签 */
  update: (id: number, name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.put(ApiPaths.category.path, {
      body: { id, name }
    }))
  },
  /** 删除标签 */
  delete: (params: { id?: number; name?: string }): Promise<ApiResponse<void>> => {
    const queryParams = new URLSearchParams()
    if (params.id) queryParams.append('id', params.id.toString())
    if (params.name) queryParams.append('name', params.name)
    return apiCall(http.delete(`${ApiPaths.category.path}?${queryParams.toString()}`))
  },
}

export const articleApi = {
  /** 获取文章详情 */
  getDetail: (id: number): Promise<ApiResponse<Article>> => {
    return apiCall(http.get(`${ApiPaths.article.path}/${id}`))
  },
  /** 创建文章 */
  create: (data: CreateArticleData): Promise<ApiResponse<{ id: number }>> => {
    return apiCall(http.post(ApiPaths.article.create, {
      body: data
    }))
  },
  /** 更新文章 */
  update: (id: number, data: UpdateArticleData): Promise<ApiResponse<void>> => {
    return apiCall(http.put(`${ApiPaths.article.path}/${id}`, {
      body: data
    }))
  },
  /** 删除文章 */
  delete: (id: number): Promise<ApiResponse<void>> => {
    return apiCall(http.delete(`${ApiPaths.article.path}/${id}`))
  },
}