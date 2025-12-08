import { cookies } from "next/headers";
import { verify } from "@/lib/auth/jwt";
import { db } from "@/lib/supabase";
import { Article, ResponseCommonAction } from '../types'
import {errorResponse, successResponse} from './utils'
import { AUTH_KEY } from '@/config'

/**
 * 获取文章列表
 */
export async function getArticles(): Promise<ResponseCommonAction<Article[]>> {
  try {
    const { data, error } = await db
      .from("article")
      .select(
        `
        id,
        title,
        excerpt,
        author_id,
        like_count,
        comment_count,
        favorite_count,
        view_count,
        status,
        created_at,
        article_category (
          category_id,
          category (
            id,
            name
          )
        )
      `
      )
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      throw new Error("获取文章列表失败");
    }

    console.log("data", data);

    const list =  (data || []).map((article: any) => ({
      id: article.id,
      title: article.title,
      excerpt: article.excerpt || "",
      author: {
        name: "个人博客",
        avatar: "/author.png",
      },
      tags: (article.article_category || [])
        .map((ac: any) => ac.category?.name)
        .filter(Boolean),
      publishTime: new Date(article.created_at).toLocaleDateString("zh-CN"),
      readCount: article.view_count || 0,
      likeCount: article.like_count || 0,
      commentCount: article.comment_count || 0,
    }));
    return successResponse({ data: list as unknown as Article[] })
  } catch (error) {
    console.error("获取文章列表失败:", error);
    return errorResponse('获取文章列表失败')
  }
}

/**
 * 获取文章详情
 */
export async function getArticleDetail(articleId: number) {
  try {
    // 查询文章
    const { data: article, error: articleError } = await db
      .from("article")
      .select("*")
      .eq("id", articleId)
      .single();

    if (articleError || !article) {
      return null;
    }

    // 查询文章的分类
    const { data: articleCategories } = await db
      .from("article_category")
      .select("category_id")
      .eq("article_id", articleId);

    // 获取分类详情
    const categoryIds = (articleCategories || [])
      .map((ac: any) => ac.category_id)
      .filter(Boolean);
    let categories: any[] = [];

    if (categoryIds.length > 0) {
      const { data: categoryData } = await db
        .from("category")
        .select("id, name")
        .in("id", categoryIds);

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
      categories: categories,
      likeCount: article.like_count,
      commentCount: article.comment_count,
      favoriteCount: article.favorite_count,
      viewCount: article.view_count,
      status: article.status,
      createdAt: article.created_at,
      updatedAt: article.updated_at,
    };

    // 增加阅读数（异步执行，不阻塞返回）
    db.from("article")
      .update({ view_count: (article.view_count || 0) + 1 })
      .eq("id", articleId)

    return transformedData;
  } catch (error) {
    console.error("获取文章详情失败:", error);
    return null;
  }
}

/**
 * 获取当前用户ID（服务端）
 */
export async function getCurrentUserId(): Promise<number | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_KEY)?.value;
    if (!token) {
      return null;
    }
    const { uid } = await verify(token);
    return uid ? parseInt(uid) : null;
  } catch {
    return null;
  }
}


export async function createArticleAction() {

}
