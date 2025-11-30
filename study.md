# shadcn/ui

### 安装

```bash
pnpm dlx shadcn@latest init
```

### CLI

`Ctrl+C` / `Ctrl+V` 的官方自动化脚本到自己的项目中

### 添加组件

```bash
pnpm dlx shadcn@latest add button
# 就会生成 @components/ui/button.tsx 文件
```

### components.json

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  /**
   * new-york(现代风格)  default 经典风格
   */
  "style": "new-york",
  /**
   * 是否使用 react server component
   */
  "rsc": true,
  /**
   * 是否使用 tsx
   */
  "tsx": true,
  /**
   * tailwindcss 配置
   */
  "tailwind": {
    "config": "", // Tailwind 配置文件路径
    "css": "src/app/globals.css", // Tailwind CSS 文件路径
    "baseColor": "neutral", // 默认颜色
    "cssVariables": true, // 是否使用 CSS 变量
    "prefix": "" // CSS 样式前缀
  },
  /**
   * 图标库
   */
  "iconLibrary": "lucide",
  /**
   * 路径别名（就是复杂粘贴的时候，在你的源码中生成的路径，就比如说，你在组件中依赖了一个工具库，那么在组件的路径，就会根据你这里的来编写）
   */
  "aliases": {
    "components": "@/components", // 组件路径别名
    "utils": "@/lib/utils", // 工具函数路径别名
    "ui": "@/components/ui", // UI 组件路径别名
    "lib": "@/lib", // 工具函数路径别名
    "hooks": "@/hooks" // 钩子函数路径别名
  },
  /**
   * 注册表
   */
  "registries": {}
}
```


```bash

app
├─ login
|  ├─ components          
|     └─ login-form.tsx   // 客户端组件，真正发请求
│  ├─ page.tsx            // 服务端组件，渲染页面
│  
apis
│  └─ auth
│     └─ login
│        └─ route.ts     
components
libs
middleware.ts    
```

# api 接口编写

- 在 app 目录里，任何文件夹只要包含 route.ts（或 .js），Next.js 就会把该文件暴露为对应 URL 的 API 端点（也就是生成 HTTP 请求）。
- route.ts 不能与同一文件夹的 page.tsx 同时存在——二者互斥。
- 支持的导出函数名即 HTTP 方法：GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS。
- 访问路径 = 文件夹路径；例如 `app/api/auth/login/route.ts` 对应 `/api/auth/login`(nextjs 内部会自动处理 app下的 api 文件夹)。

## 注册登录的两种方式

方式一：自己手动实现

```ts
// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'   // 仅当普通数据库
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const { username, password } = await req.json()

  // 1. 哈希密码
  const hash = bcrypt.hashSync(password, 10)

  // 2. 插入自建 users 表
  const { data, error } = await db
    .from('users')
    .insert({ username, password_hash: hash })
    .select('id')
    .single()

  if (error) return NextResponse.json({ msg: error.message }, { status: 400 })

  // 3. 返回成功
  return NextResponse.json({ uid: data.id })
}


// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'
import bcrypt from 'bcryptjs'
import { sign } from '@/lib/jwt' // 自己封装的 jwt.sign

export async function POST(req: NextRequest) {
  const { username, password } = await req.json()

  // 1. 按用户名拿哈希
  const { data: user } = await db
    .from('users')
    .select('id,password_hash')
    .eq('username', username)
    .single()

  if (!user || !bcrypt.compareSync(password, user.password_hash))
    return NextResponse.json({ msg: '账号或密码错误' }, { status: 401 })

  // 2. 发 JWT
  const token = sign(user.id)

  // 3. 写 HttpOnly Cookie
  const res = NextResponse.json({ ok: true })
  res.headers.append('Set-Cookie', `token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=900`)
  return res
}
```

supabase auth 实现

```ts
// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  const sb = createRouteHandlerClient({ cookies: () => cookies() })

  // 1. 调官方注册接口（远程）
  const { data, error } = await sb.auth.signUp({ email, password })

  if (error) return NextResponse.json({ msg: error.message }, { status: 400 })

  // 2. 可选：把 uid 写到你自己的 profiles 表
  // await sb.from('profiles').insert({ id: data.user!.id })

  // 3. 官方已自动把刷新令牌写 HttpOnly Cookie，前端不用管
  return NextResponse.json({ uid: data.user!.id })
}

// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  const sb = createRouteHandlerClient({ cookies: () => cookies() })

  // 1. 调官方登录接口（远程）
  const { data, error } = await sb.auth.signInWithPassword({ email, password })

  if (error) return NextResponse.json({ msg: error.message }, { status: 401 })

  // 2. 官方已自动把 access/refresh 写 Cookie
  return NextResponse.json({ uid: data.user.id })
}
```

官方操作的是，它内置的 users 表，而不是我们自己的表，如果还要保存其他用户信息，可能就需要单独操作其他的表 profile 等。

优点就是：集成了很多内置很高级的功能。

| 能力                    | 自己写要花多久      | 官方 Auth 一句话               |
| --------------------- | ------------ | ------------------------- |
| 密码加密 + 盐              | 半天 + 安全审计    | 零行代码                      |
| 防暴力、防定时攻击             | 1-2 天        | 零行代码                      |
| 邮箱验证 / 激活码            | 1-2 天        | `confirmEmail: true`      |
| 找回密码                  | 1-2 天        | `resetPasswordForEmail()` |
| Magic Link（无密码）       | 1-2 天        | `signInWithOtp()`         |
| OAuth（Google、GitHub…） | 每平台 1 天      | 控制台填 2 个 Key              |
| JWT 签发、刷新、吊销          | 1-2 天        | 自动                        |
| 多因素认证（MFA）            | 3-5 天        | `enroll()`、`challenge()`  |
| 服务端 SSR 友好            | 要自己存 Session | Cookie 自动刷                |
| 审计日志（登录 IP、时间）        | 半天           | 控制台一键看                    |


# tailwindcss 的编写顺序

先布局，再盒子，再样式，再交互，再响应式。


# next 定义环境变量

默认支持，设置之后，只需要重启一下就行了。

针对服务器组件，名字可以随便取，都能读取到。针对客户端组件，名字开头必须以 `NEXT_PUBLIC_`，不满足要求，客户端读取出来就是 undefined