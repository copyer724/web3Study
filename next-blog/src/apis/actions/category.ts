import { db } from "@/lib/supabase";

import {errorResponse, successResponse} from './utils'
import { ResponseCommonAction } from './auth'
import { Tag } from '../types'


export async function getCategories(): Promise<ResponseCommonAction<Tag[]>> {
  try {
    const result = await db
      .from("category")
      .select("id, name, order, created_at, updated_at, article_count");
    if (result.error) {
      throw new Error("获取分类失败");
    }
    const transformedData = result.data?.map(({ article_count, ...rest }) => ({
      ...rest,
      articleCount: article_count,
    }));
    return successResponse({data: transformedData})
  } catch (err: any) {
    console.error("获取分类失败:", err);
    return errorResponse('获取分类失败')
  }
}


