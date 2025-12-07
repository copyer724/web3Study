import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function GET() {
  try {
    const { data: categories, error } = await db
      .from('category')
      .select('id, name, order, created_at, updated_at, article_count')
      .order('order', { ascending: true })

    if (error) {
      return NextResponse.json(
        { code: 500, msg: '获取分类列表失败' },
        { status: 500 }
      )
    }

    // 转换字段名
    const transformedData = categories.map((category: any) => ({
      id: category.id,
      name: category.name,
      order: category.order,
      articleCount: category.article_count || 0,
      createdAt: category.created_at,
      updatedAt: category.updated_at,
    }))

    return NextResponse.json({
      code: 0,
      data: transformedData
    })
  } catch (err: any) {
    console.error('获取分类列表失败:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}
