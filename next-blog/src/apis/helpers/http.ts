import { FetchClient } from '@copyer/fetch'
import type { FetchClientInstance, RequestContext, ResponseContext} from '@copyer/fetch'
import { toast } from "sonner";
import { getToken, removeToken } from '@/lib/auth/token'

/**
 * 跳转到登录页面
 */
function redirectToLogin() {
  if (typeof window !== 'undefined') {
    // 清除 token
    removeToken();
    // 跳转到登录页面
    window.location.href = '/login';
  }
}

const defaultConfig: FetchClientInstance = {
  baseUrl: '',
  hooks: {
    // 请求拦截器：自动添加 token
    requestInterceptor: [
      async (context: RequestContext) => {
        const token = getToken()
        console.log('token', token)
        if (token) {
          // 添加 Authorization header
          context.options.headers = {
            ...context.options.headers,
            Authorization: `Bearer ${token}`,
          }
        }
        return context
      },
    ],
    // 响应拦截器：统一处理错误
    responseInterceptor: [
      async (context: ResponseContext) => {
        const { response } = context;
        const data = await response.json();
        console.log('data', data)
        if(data.code === 401) {
          toast.error('登录过期，请重新登录');
          // 跳转到登录页面
          redirectToLogin();
          throw new Error(JSON.stringify(data));
        }
        if(data.code !== 0) {
          toast.error(data?.msg || '请求失败');
          throw new Error(JSON.stringify(data));
        }
        return data
      },
    ],
  },
}

export const http = new FetchClient(defaultConfig)