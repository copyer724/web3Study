/**
 * common response
 */
export interface ApiResponse<T = any> {
  code: number;
  msg?: string;
  data?: T;
}

/**
 * login response
 */
export interface LoginResponseData {
  id: number;
  username: string;
  token: string;
}

/**
 * register response
 */
export interface RegisterResponseData {
  uid: number;
}

/**
 * server action common response
 */
export type ResponseCommonAction<T = any> = {
  success: boolean;
  message: string | null;
  code?: number;
  data?: T;
};

/**
 * userInfo response
 */
export interface UserInfoResponseData {
  id: number;
  username: string;
  nickname: string | null;
  createdAt: string;
}

/**
 * category response
 */
export interface Category {
  id: number;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  articleCount?: number;
}

/**
 * tag response
 */
export interface Tag {
  id: number;
  name: string;
  order: number;
  created_at?: string;
  updated_at?: string;
  articleCount?: number;
  article_count?: number;
}

/**
 * article response
 */
export interface Article {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  authorId: number;
  categories: Array<{ id: number; name: string }>;
  likeCount: number;
  commentCount: number;
  favoriteCount: number;
  viewCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * create article data
 */
export interface CreateArticleData {
  title: string;
  excerpt: string;
  content: string;
  categoryIds: number[];
}

/**
 * update article data
 */
export type UpdateArticleData = CreateArticleData;
