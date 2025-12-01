/**
 * @file 用于服务端请求的 API 操作
 */

import { db, sql } from "@/lib/supabase"

export async function getCategories() {
  try {
    const result = await db.from('category').select('id, name, order, created_at, updated_at, article_count')
    if (result.error) {
      return result
    }
    const transformedData = result.data?.map(({ article_count, ...rest }) => ({
      ...rest,
      articleCount: article_count
    }))
    
    return {
      ...result,
      data: transformedData
    }
  } catch(err: any) {
    console.error('获取分类失败:', err)
    throw new Error('获取分类失败')
  }
}