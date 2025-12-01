import { NextResponse, NextRequest } from "next/server";
import { db } from "@/lib/db/supabase";
import { requireUserId } from "@/lib/auth/server";
import { articleSchema } from "@/lib/utils/zodSchema";

// 获取文章详情
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const articleId = parseInt(id);

    if (isNaN(articleId)) {
      return NextResponse.json(
        { code: 400, msg: '无效的文章ID' },
        { status: 400 }
      );
    }

    // 查询文章
    const { data: article, error: articleError } = await db
      .from('articles')
      .select('*')
      .eq('id', articleId)
      .single();

    if (articleError || !article) {
      return NextResponse.json(
        { code: 404, msg: '文章不存在' },
        { status: 404 }
      );
    }

    // 查询文章的分类
    const { data: articleCategories } = await db
      .from('article_categories')
      .select('category_id')
      .eq('article_id', articleId);

    // 获取分类详情
    const categoryIds = (articleCategories || []).map((ac: any) => ac.category_id).filter(Boolean);
    let categories: any[] = [];
    
    if (categoryIds.length > 0) {
      const { data: categoryData } = await db
        .from('category')
        .select('id, name')
        .in('id', categoryIds);
      
      categories = (categoryData || []).map((c: any) => ({
        id: c.id,
        name: c.name,
      }));
    }

    // 转换字段名
    const transformedData = {
      id: article.id,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      authorId: article.author_id,
      categoryId: article.category_id,
      categories: categories,
      likeCount: article.like_count,
      commentCount: article.comment_count,
      favoriteCount: article.favorite_count,
      viewCount: article.view_count,
      status: article.status,
      createdAt: article.created_at,
      updatedAt: article.updated_at,
    };

    // 增加阅读数
    await db
      .from('articles')
      .update({ view_count: (article.view_count || 0) + 1 })
      .eq('id', articleId)
      .catch(() => {
        // 忽略错误，不影响返回
      });

    return NextResponse.json({
      code: 0,
      data: transformedData
    });
  } catch (err: any) {
    console.error('获取文章详情失败:', err);
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    );
  }
}

// 更新文章
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = requireUserId(req);
    const { id } = await params;
    const articleId = parseInt(id);
    const body = await req.json();

    if (isNaN(articleId)) {
      return NextResponse.json(
        { code: 400, msg: '无效的文章ID' },
        { status: 400 }
      );
    }

    // 验证数据
    const validatedData = articleSchema.parse(body);
    const { title, excerpt, content, categoryIds } = validatedData;

    // 检查文章是否存在且属于当前用户
    const { data: article } = await db
      .from('articles')
      .select('author_id')
      .eq('id', articleId)
      .single();

    if (!article) {
      return NextResponse.json(
        { code: 404, msg: '文章不存在' },
        { status: 404 }
      );
    }

    if (article.author_id !== parseInt(userId)) {
      return NextResponse.json(
        { code: 403, msg: '无权修改此文章' },
        { status: 403 }
      );
    }

    // 更新文章
    const { error: updateError } = await db
      .from('articles')
      .update({
        title: title.trim(),
        excerpt: excerpt.trim(),
        content: content,
        category_id: categoryIds[0] || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', articleId);

    if (updateError) {
      console.error('更新文章失败:', updateError);
      return NextResponse.json(
        { code: 500, msg: '更新文章失败' },
        { status: 500 }
      );
    }

    // 更新分类关联
    // 1. 删除旧的关联
    await db
      .from('article_categories')
      .delete()
      .eq('article_id', articleId);

    // 2. 创建新的关联
    if (categoryIds.length > 0) {
      const articleCategories = categoryIds.map((categoryId: number) => ({
        article_id: articleId,
        category_id: categoryId,
      }));

      const { error: relationError } = await db
        .from('article_categories')
        .insert(articleCategories);

      if (relationError) {
        console.error('更新分类关联失败:', relationError);
        return NextResponse.json(
          { code: 500, msg: '更新分类关联失败' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      code: 0,
      msg: '更新成功'
    });
  } catch (err: any) {
    console.error('更新文章失败:', err);
    
    // Zod 验证错误
    if (err.name === 'ZodError') {
      return NextResponse.json(
        { code: 400, msg: err.errors[0]?.message || '数据验证失败' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    );
  }
}

// 删除文章
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = requireUserId(req);
    const { id } = await params;
    const articleId = parseInt(id);

    if (isNaN(articleId)) {
      return NextResponse.json(
        { code: 400, msg: '无效的文章ID' },
        { status: 400 }
      );
    }

    // 检查文章是否存在且属于当前用户
    const { data: article } = await db
      .from('articles')
      .select('author_id')
      .eq('id', articleId)
      .single();

    if (!article) {
      return NextResponse.json(
        { code: 404, msg: '文章不存在' },
        { status: 404 }
      );
    }

    if (article.author_id !== parseInt(userId)) {
      return NextResponse.json(
        { code: 403, msg: '无权删除此文章' },
        { status: 403 }
      );
    }

    // 删除文章（级联删除会自动删除关联的分类、评论、点赞、收藏）
    const { error: deleteError } = await db
      .from('articles')
      .delete()
      .eq('id', articleId);

    if (deleteError) {
      console.error('删除文章失败:', deleteError);
      return NextResponse.json(
        { code: 500, msg: '删除文章失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      code: 0,
      msg: '删除成功'
    });
  } catch (err: any) {
    console.error('删除文章失败:', err);
    return NextResponse.json(
      { code: 500, msg: '服务器内部错误' },
      { status: 500 }
    );
  }
}

