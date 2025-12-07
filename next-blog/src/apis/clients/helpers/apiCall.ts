import { ApiResponse } from '../types'

/**
 * promise 类型包装
 * @param promise
 * @returns
 */
export async function apiCall<T>(promise: Promise<Response>): Promise<ApiResponse<T>> {
  const result = await promise
  return result as unknown as ApiResponse<T>
}