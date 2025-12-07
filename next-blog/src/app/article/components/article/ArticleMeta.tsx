'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Edit, Calendar, Eye, Heart, MessageSquare } from 'lucide-react'

interface ArticleMetaProps {
  articleId: number
  createdAt: string
  viewCount: number
  likeCount: number
  commentCount: number
  authorId: number
  currentUserId: number | null
}

export function ArticleMeta({
  articleId,
  createdAt,
  viewCount,
  likeCount,
  commentCount,
  authorId,
  currentUserId,
}: ArticleMetaProps) {
  const router = useRouter()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  console.log("currentUserId======>", currentUserId)

  // 只有文章作者才能看到编辑按钮
  const canEdit = currentUserId !== null && currentUserId === authorId

  return (
    <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
      {/* 左侧：元信息 */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(createdAt)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Eye className="h-4 w-4" />
          <span>{viewCount || 0}</span>
        </div>
        <div className="flex items-center gap-1">
          <Heart className="h-4 w-4" />
          <span>{likeCount || 0}</span>
        </div>
        <div className="flex items-center gap-1">
          <MessageSquare className="h-4 w-4" />
          <span>{commentCount || 0}</span>
        </div>
      </div>

      {/* 右侧：编辑按钮 */}
      {canEdit && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/article/${articleId}/edit`)}
          className="gap-2"
        >
          <Edit className="h-4 w-4" />
          <span>编辑文章</span>
        </Button>
      )}
    </div>
  )
}

