import { NextResponse, NextRequest } from "next/server";
import { db } from "@/lib/db/supabase";

export async function GET(req: NextRequest) {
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name } = body

    if (!name || !name.trim()) {
      return NextResponse.json(
        { code: 400, msg: '标签名称不能为空' },
        { status: 400 }
      )
    }

    // 获取当前最大 order 值
    const { data: maxOrderData } = await db
      .from('category')
      .select('order')
      .order('order', { ascending: false })
      .limit(1)
      .single()

    const nextOrder = maxOrderData?.order ? maxOrderData.order + 1 : 0

    const { data: category, error } = await db
      .from('category')
      .insert({
        name: name.trim(),
        order: nextOrder,
        article_count: 0
      })
      .select('id, name, order, created_at, updated_at, article_count')
      .single()

    if (error) {
      return NextResponse.json(
        { code: 500, msg: '添加标签失败' },
        { status: 500 }
      )
    }

    // 转换字段名
    const transformedData = {
      ...category,
      articleCount: category.article_count,
    }

    return NextResponse.json({
      code: 0,
      data: transformedData
    })
  } catch (err: any) {
    console.error('添加标签失败:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name } = body

    if (!id) {
      return NextResponse.json(
        { code: 400, msg: '请提供标签 id' },
        { status: 400 }
      )
    }

    if (!name || !name.trim()) {
      return NextResponse.json(
        { code: 400, msg: '标签名称不能为空' },
        { status: 400 }
      )
    }

    const { data: category, error } = await db
      .from('category')
      .update({
        name: name.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id, name, order, created_at, updated_at, article_count')
      .single()

    if (error) {
      return NextResponse.json(
        { code: 500, msg: '更新标签失败' },
        { status: 500 }
      )
    }

    // 转换字段名
    const transformedData = {
      ...category,
      articleCount: category.article_count,
    }

    return NextResponse.json({
      code: 0,
      data: transformedData
    })
  } catch (err: any) {
    console.error('更新标签失败:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const name = searchParams.get('name')

    if (!id && !name) {
      return NextResponse.json(
        { code: 400, msg: '请提供标签 id 或 name' },
        { status: 400 }
      )
    }

    let query = db.from('category').delete()
    
    if (id) {
      query = query.eq('id', id)
    } else if (name) {
      query = query.eq('name', name)
    }

    const { error } = await query

    if (error) {
      return NextResponse.json(
        { code: 500, msg: '删除标签失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      code: 0,
      msg: '删除成功'
    })
  } catch (err: any) {
    console.error('删除标签失败:', err)
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    )
  }
}
