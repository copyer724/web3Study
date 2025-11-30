import { db, sql } from "@/lib/db/supabase"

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

// SQL 形式
// export async function getSqlCategory() {
//   try {
//   const categories = await sql`
//       SELECT 
//         id, 
//         name, 
//         "order", 
//         created_at, 
//         updated_at, 
//         article_count as "articleCount"
//       FROM category
//       ORDER BY "order" ASC
//     `
//     return {
//       error: null,
//       data: categories
//     }
//   } catch(err: any) {
//     console.error('获取分类失败:', err)
//     throw new Error('获取分类失败')
//   }
// }