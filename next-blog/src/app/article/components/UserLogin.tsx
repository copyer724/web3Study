'use client'

import { useUserStore } from '@/stores/user'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import Link from 'next/link'

export default function UserLogin() {
  const { userInfo } = useUserStore()
  
  if (!userInfo.id) {
    return (
      <Button variant="default" size="sm" className="hidden md:flex" asChild>
        <Link href="/login">登录</Link>
      </Button>
    )
  }

  // 优先显示 nickname，如果没有则显示 username
  const displayName = userInfo.nickname || userInfo.username
  // 获取首字符作为头像显示
  const avatarText = displayName.charAt(0).toUpperCase()

  return (
    <div className="hidden md:flex items-center gap-2">
      <Avatar className="h-8 w-8">
        <AvatarFallback>{avatarText}</AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium">{displayName}</span>
    </div>
  )
}