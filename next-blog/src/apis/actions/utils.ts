import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verify } from "@/lib/auth/jwt";
import { AUTH_KEY } from "@/config";
import { toast } from "sonner";

/**
 * error response
 */
export function errorResponse(
  msg: string,
  otherResponse?: Record<string, any>
) {
  return {
    success: false,
    message: msg,
    ...(otherResponse || {}),
  };
}

/**
 * success response
 */
export function successResponse<T = any>(data: { data?: T; message?: string }) {
  return {
    success: true,
    message: data?.message || "成功",
    data: data?.data,
  };
}

/**
 * 获取当前已认证的用户 ID
 * 如果未登录或 token 无效，返回 null
 */
export async function getAuthenticatedUserId(): Promise<number | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_KEY)?.value;
    if (!token) {
      return null;
    }
    const { uid } = await verify(token);
    return uid ? parseInt(uid) : null;
  } catch {
    // token 无效或过期
    return null;
  }
}

/**
 * 类型守卫：检查是否为错误响应
 */
export function isErrorResponse(
  result: number | ReturnType<typeof errorResponse>
): result is ReturnType<typeof errorResponse> {
  return (
    typeof result === "object" &&
    "success" in result &&
    result.success === false
  );
}

/**
 * 要求必须登录
 * 如果未登录或 token 无效，返回错误响应对象
 * 成功时返回用户 ID
 *
 * 使用方式：
 * const authResult = await requireAuth();
 * if (isErrorResponse(authResult)) {
 *   return authResult; // 返回错误响应
 * }
 * const userId = authResult; // 类型为 number
 */
export async function requireAuth(): Promise<
  number | ReturnType<typeof errorResponse>
> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return errorResponse("认证失败，请先登录", { code: 401 });
  }

  return userId;
}
