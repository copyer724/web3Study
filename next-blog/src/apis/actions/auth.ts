"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "@/lib/supabase";
import { sign } from "@/lib/auth/jwt";
import { AUTH_KEY } from "@/config";
import { loginSchema, registerSchema ,type LoginFormType , type RegisterFormType} from "../zodSchema";
import { errorResponse, successResponse, requireAuth, isErrorResponse } from './utils'

export type ResponseCommonAction<T = any> ={
  success: boolean
  message: string|null
  data?: T
}

/** =============================== 登录 =============================== */

export type LoginActionResult = ResponseCommonAction<{token?: string | null}>

const DEFAULT_ERROR = "账号或密码错误";

export async function loginAction(
  prevState: LoginActionResult | null,
  values: LoginFormType
): Promise<LoginActionResult> {
  try {
    const validateResult = loginSchema.safeParse(values);
    if (!validateResult.success) {
      return errorResponse('请输入正确的用户名和密码')
    }
    const { username, password } = validateResult.data;
    const { data: user, error } = await db
      .from("users")
      .select("id, username, password")
      .eq("username", username)
      .single();

    if (error || !user) {
      return errorResponse(DEFAULT_ERROR)
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return errorResponse(DEFAULT_ERROR)
    }

    const token = await sign(user.id.toString());

    const cookieStore = await cookies();
    cookieStore.set({
      name: AUTH_KEY,
      value: token,
      // 关键安全属性：防止XSS攻击(阻止JavaScript访问此Cookie)
      httpOnly: true,
      // 关键安全属性：防止CSRF攻击
      sameSite: "lax",
      // 只在生产环境强制 HTTPS 传输
      secure: process.env.NODE_ENV === "production",
      // Cookie 生效路径：整站通用
      path: "/",
    });
    return successResponse({ message: '登录成功', data: {token}})
  } catch (error) {
    console.error("登录失败:", error);
    return errorResponse("登录失败，请稍后重试")
  }
}

/** =============================== 注册 =============================== */
export async function registerAction(
  prevState: LoginActionResult | null,
  values: RegisterFormType
): Promise<ResponseCommonAction> {
  try {
    const validateResult = registerSchema.safeParse(values);
    if (!validateResult.success) {
      return errorResponse('请输入正确的用户名和密码')
    }
    const { username, password, confirmPassword, nickname } = validateResult.data
    if(password !== confirmPassword) {
      return {
        success: false,
        message: '密码不一致'
      }
    }
    const { data: exist } = await db
      .from("users")
      .select("id")
      .eq("username", username)
      .single();

    if (exist) {
      return errorResponse('该用户已经存在')
    }
    const encryptPassword = bcrypt.hashSync(password, 10);

    const { error } = await db
      .from("users")
      .insert({ username, password: encryptPassword, nickname: nickname || null, role: 'user' })
      .select("id")
      .single();

    if (error) {
      console.error('注册失败：',error)
      return errorResponse('注册失败，请稍后重试')
    }

    return {
      success: true,
      message: '注册成功'
    }
  } catch(error) {
    console.error("注册失败:", error);
    return errorResponse('注册失败，请稍后重试')
  }
}


/** =============================== 获取用户信息 =============================== */

export interface UserInfo {
  id: number,
  username: string,
  nickname: string,
  createdAt: string,
}
export type UserInfoResult = ResponseCommonAction<UserInfo>

export async function getUserInfoAction(): Promise<UserInfoResult> {
  try {
     const authResult = await requireAuth();
     if (isErrorResponse(authResult)) {
       return authResult;
     }
     const userId = authResult;
     const { data: user, error } = await db
      .from('users')
      .select('id, username, nickname, created_at')
      .eq('id', userId)
      .single()

    if (error || !user) {
      return errorResponse("用户不存在")
    }

    return successResponse({
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname || null,
        createdAt: user.created_at,
      }
    })
  } catch(error) {
    console.error("获取用户失败：", error);
    return errorResponse("获取用户信息失败")
  }
}


