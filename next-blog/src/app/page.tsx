import { redirect } from 'next/navigation'

export default function Page() {
  return (
    redirect('/article')
  )
}

/** 
 * import { redirect, permanentRedirect } from 'next/navigation'
 * 理解 permanentRedirect 和 redirect 的区别
 * permanentRedirect 是永久重定向，会告诉浏览器这个资源已经不存在了，以后不要再来访问了 308
 * redirect 是临时重定向，会告诉浏览器这个资源还在，只是暂时不在了，以后还会再来访问 307
 */
