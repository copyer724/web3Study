import { apiCall } from './helpers/apiCall'
import { http } from './helpers/http'
import { ApiResponse, Tag } from '../types'

export const categoryApi = {
  /** 添加标签 */
  list: (): Promise<ApiResponse<Tag[]>> => {
    return apiCall(http.get('/api/category'))
  },
  /** 添加标签 */
  add: (name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.post('/api/category', {
      body: { name }
    }))
  },
  /** 更新标签 */
  update: (id: number, name: string): Promise<ApiResponse<Tag>> => {
    return apiCall(http.put('/api/category', {
      body: { id, name }
    }))
  },
  /** 删除标签 */
  delete: (params: { id?: number; name?: string }): Promise<ApiResponse<void>> => {
    const queryParams = new URLSearchParams()
    if (params.id) queryParams.append('id', params.id.toString())
    if (params.name) queryParams.append('name', params.name)
    return apiCall(http.delete(`/api/category?${queryParams.toString()}`))
  },
}