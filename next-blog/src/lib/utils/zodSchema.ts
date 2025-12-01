/**
 * @file 抽离改文件的目的是：感觉客户端和服务端都在写一模一样的验证代码，所以抽离出来，方便复用
 */

import { z } from "zod";

/** 导出 zod 实例，方便在其他地方使用 */
export { z }

/** 登录表单验证 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(3, '用户名至少 3 位')
    .max(20, '用户名最多 20 位')
    .regex(/^[a-zA-Z0-9_]+$/, '只能包含字母、数字、下划线'),
  password: z
    .string()
    .min(6, '密码至少 6 位')
    .max(64, '密码最多 64 位'),
});

export type LoginFormType = z.infer<typeof loginSchema>;


/** 注册表单验证 */
export const registerSchema = z.object({
  username: z.string().min(1, { message: "请输入用户名" }),
  password: z.string().min(6, { message: "请输入密码" }),
  confirmPassword: z.string().min(6, { message: "请输入确认密码" }),
  nickname: z.string().optional(),
});

export type RegisterFormType = z.infer<typeof registerSchema>;

/** 文章表单验证 */
export const articleSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200字符'),
  excerpt: z.string().min(1, '摘要不能为空').max(500, '摘要不能超过500字符'),
  content: z.string().min(1, '内容不能为空'),
  categoryIds: z.array(z.number()).min(1, '至少选择一个分类'),
});

export type ArticleFormType = z.infer<typeof articleSchema>;

