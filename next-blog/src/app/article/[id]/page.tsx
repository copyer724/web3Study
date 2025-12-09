import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RichTextRenderer } from '@/app/article/components/article/RichTextRenderer'
import { ArticleMeta } from '@/app/article/components/article/ArticleMeta'
import { getArticleDetailAction, getCurrentUserIdAction } from '@/apis/actions/article'
import { ArrowLeft } from 'lucide-react'
import { Article } from '@/apis/types'

interface ArticleDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { id } = await params

  // 并行获取文章详情和当前用户ID
  const [articleRes, currentUserId] = await Promise.all([
    getArticleDetailAction(parseInt(id)),
    getCurrentUserIdAction(),
  ])

  if (!articleRes.success) {
    return notFound()
  }

  const article = articleRes.data as Article

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="gap-2"
          >
            <Link href="/article/list">
              <ArrowLeft className="h-4 w-4" />
              <span>返回</span>
            </Link>
          </Button>
        </div>

        {/* 文章头部 */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{article.title}</h1>

          {/* 元信息和编辑按钮（客户端组件） */}
          <ArticleMeta
            articleId={article.id}
            createdAt={article.createdAt}
            viewCount={article.viewCount}
            likeCount={article.likeCount}
            commentCount={article.commentCount}
            authorId={article.authorId}
            currentUserId={currentUserId}
          />

          {/* 分类标签 */}
          {article.categories && article.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {article.categories.map((category) => (
                <Badge key={category.id} variant="secondary">
                  {category.name}
                </Badge>
              ))}
            </div>
          )}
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

