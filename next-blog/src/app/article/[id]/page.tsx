'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { articleApi } from '@/lib/api/apis'
import { RichTextRenderer } from '@/components/article/RichTextRenderer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Loader2, Calendar, Eye, Heart, MessageSquare } from 'lucide-react'

export default function ArticleDetailPage() {
  const params = useParams()
  const router = useRouter()
  const articleId = parseInt(params.id as string)
  const [loading, setLoading] = useState(true)
  const [article, setArticle] = useState<any>(null)

  useEffect(() => {
    loadArticle()
  }, [articleId])

  const loadArticle = async () => {
    if (isNaN(articleId)) {
      toast.error('无效的文章ID')
      router.push('/article')
      return
    }

    try {
      setLoading(true)
      const res = await articleApi.getDetail(articleId)
      if (res.code === 0 && res.data) {
        setArticle(res.data)
      } else {
        toast.error('文章不存在')
        router.push('/article')
      }
    } catch (error: any) {
      console.error('加载文章失败:', error)
      toast.error('加载文章失败')
      router.push('/article')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!article) {
    return null
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回</span>
          </Button>
        </div>

        {/* 文章头部 */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{article.title}</h1>
          
          {/* 摘要 */}
          <p className="text-lg text-muted-foreground mb-4">{article.excerpt}</p>

          {/* 元信息 */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(article.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              <span>{article.viewCount || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              <span>{article.likeCount || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              <span>{article.commentCount || 0}</span>
            </div>
          </div>

          {/* 分类标签 */}
          {article.categories && article.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {article.categories.map((category: any) => (
                <Badge key={category.id} variant="secondary">
                  {category.name}
                </Badge>
              ))}
            </div>
          )}

          {/* 编辑按钮 */}
          <div className="mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/article/${articleId}/edit`)}
              className="gap-2"
            >
              <Edit className="h-4 w-4" />
              <span>编辑文章</span>
            </Button>
          </div>
        </div>

        {/* 分割线 */}
        <div className="border-t mb-8" />

        {/* 文章内容 */}
        <div className="prose prose-lg max-w-none">
          <RichTextRenderer content={article.content} />
        </div>
      </div>
    </div>
  )
}

