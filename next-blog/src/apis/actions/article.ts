'use server'

import { cookies } from "next/headers";
import { verify } from "@/lib/auth/jwt";
import { db } from "@/lib/supabase";
import { articleSchema, ArticleFormType } from "../zodSchema";
import { Article, ResponseCommonAction } from "../types";
import {
  errorResponse,
  successResponse,
  requireAuth,
  isErrorResponse,
} from "./utils";
import { AUTH_KEY } from "@/config";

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

    const list = (data || []).map((article: any) => ({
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
    return successResponse({ data: list as unknown as Article[] });
  } catch (error) {
    console.error("获取文章列表失败:", error);
    return errorResponse("获取文章列表失败");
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
      .eq("id", articleId);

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

/** 创建文章 */
export type CreateArticleActionResult = ResponseCommonAction;
export async function createArticleAction(
  prevState: CreateArticleActionResult,
  body: ArticleFormType
): Promise<CreateArticleActionResult> {
  try {
    // 验证参数
    const validateResult = articleSchema.safeParse(body);
    if (!validateResult.success) {
      const firstError = validateResult.error.issues?.[0];
      return errorResponse(
        firstError?.message || "参数验证失败",
        { code: 400 }
      );
    }

    const validatedData = validateResult.data;

    // 授权
    const authResult = await requireAuth();
    if (isErrorResponse(authResult)) {
      return authResult;
    }
    const userId = authResult;

    // 插入 article 表（一个insert就会开启一个事务，所以这里存在两个insert，没法开启回滚，要么直接采用 sql 的写法， 这里展示不采用回滚）
    const articleRes = await db
      .from("article")
      .insert({
        title: validatedData.title.trim(),
        excerpt: validatedData.excerpt.trim(),
        content: validatedData.content,
        like_count: 0,
        comment_count: 0,
        favorite_count: 0,
        view_count: 0,
        author_id: userId,
        status: 1, // 1 发布 0 草稿
      })
      .select("id")
      .single();

    if (articleRes.error || !articleRes.data?.id) {
      console.error("创建文章失败:", articleRes.error);
      return errorResponse(
        articleRes.error?.message || "创建文章失败",
        { code: 500 }
      );
    }

    const articleId = articleRes.data.id;

    // 若存在分类标签，插入中间表
    if (validatedData.categoryIds?.length) {
      const rows = validatedData.categoryIds.map((categoryId) => ({
        category_id: categoryId,
        article_id: articleId,
      }));

      const articleCategoryRes = await db
        .from("article_category")
        .insert(rows);

      if (articleCategoryRes.error) {
        console.error("关联分类失败:", articleCategoryRes.error);
        // 回滚：删除已创建的文章
        await db.from("article").delete().eq("id", articleId);
        return errorResponse(
          articleCategoryRes.error.message || "关联分类失败",
          { code: 500 }
        );
      }

      // 更新分类文章数（异步执行，不阻塞主流程）
      // 注意：如果失败会在定时任务中修复，不影响主流程
      Promise.all(
        validatedData.categoryIds.map(async (categoryId: number) => {
          try {
            // 先获取当前计数
            const { data: category } = await db
              .from("category")
              .select("article_count")
              .eq("id", categoryId)
              .single();

            if (category) {
              await db
                .from("category")
                .update({
                  article_count: (category.article_count || 0) + 1,
                })
                .eq("id", categoryId);
            }
          } catch (error) {
            // 忽略错误
            console.warn(`更新分类 ${categoryId} 文章数失败:`, error);
          }
        })
      ).catch(() => {
        // 忽略错误
      });
    }

    return successResponse({ message: "新增成功", data: { id: articleId } });
  } catch (err: any) {
    console.error("新增失败", err);
    return errorResponse(
      err?.message || "新增失败",
      { code: 500 }
    );
  }
}
