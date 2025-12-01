import { NextResponse, NextRequest } from "next/server";
import { db } from "@/lib/db/supabase";
import { requireUserId } from "@/lib/auth/server";
import { articleSchema } from "@/lib/utils/zodSchema";

export async function POST(req: NextRequest) {
  try {
    const userId = requireUserId(req);
    const body = await req.json();
    
    // 验证数据
    const validatedData = articleSchema.parse(body);
    const { title, excerpt, content, categoryIds } = validatedData;

    // 开始事务：创建文章并关联分类
    const { data: article, error: articleError } = await db
      .from('articles')
      .insert({
        title: title.trim(),
        excerpt: excerpt.trim(),
        content: content,
        author_id: parseInt(userId),
        category_id: categoryIds[0] || null, // 主分类
        status: 'published',
        like_count: 0,
        comment_count: 0,
        favorite_count: 0,
        view_count: 0,
      })
      .select('id')
      .single();

    if (articleError) {
      console.error('创建文章失败:', articleError);
      return NextResponse.json(
        { code: 500, msg: '创建文章失败' },
        { status: 500 }
      );
    }

    // 关联分类
    if (categoryIds.length > 0) {
      const articleCategories = categoryIds.map((categoryId: number) => ({
        article_id: article.id,
        category_id: categoryId,
      }));

      const { error: relationError } = await db
        .from('article_categories')
        .insert(articleCategories);

      if (relationError) {
        console.error('关联分类失败:', relationError);
        // 回滚：删除已创建的文章
        await db.from('articles').delete().eq('id', article.id);
        return NextResponse.json(
          { code: 500, msg: '关联分类失败' },
          { status: 500 }
        );
      }

      // 更新分类文章数（异步执行，不阻塞主流程）
      // 注意：这里使用增量更新，如果失败会在定时任务中修复
      Promise.all(
        categoryIds.map(async (categoryId: number) => {
          try {
            // 先获取当前计数
            const { data: category } = await db
              .from('category')
              .select('article_count')
              .eq('id', categoryId)
              .single()
            
            if (category) {
              await db
                .from('category')
                .update({ article_count: (category.article_count || 0) + 1 })
                .eq('id', categoryId)
            }
          } catch (error) {
            // 忽略错误，后续定时任务会修复
            console.warn(`更新分类 ${categoryId} 文章数失败:`, error)
          }
        })
      ).catch(() => {
        // 忽略错误
      });
    }

    return NextResponse.json({
      code: 0,
      data: { id: article.id },
      msg: '创建成功'
    });
  } catch (err: any) {
    console.error('创建文章失败:', err);
    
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

