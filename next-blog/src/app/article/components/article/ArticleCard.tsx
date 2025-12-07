import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Heart, MessageCircle, Eye } from 'lucide-react'
import { type Article } from '@/apis/types'
import Link from 'next/link'

interface ArticleCardProps {
  article: Article
}

export function ArticleCard({ article }: ArticleCardProps) {
  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k'
    }
    return num.toString()
  }

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer border-0 shadow-sm">
      <CardContent className="p-6">
        <Link href={`/article/${article.id}`}>
          <div className="space-y-3">
            {/* 标题 */}
            <h2 className="text-xl font-semibold text-foreground hover:text-primary transition-colors line-clamp-2">
              {article.title}
            </h2>

            {/* 摘要 */}
            <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
              {article.excerpt}
            </p>

            {/* 作者和标签 */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={article.author.avatar} alt={article.author.name} />
                  <AvatarFallback className="text-xs">{article.author.name[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground">{article.author.name}</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{article.publishTime}</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {article.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs font-normal">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* 统计数据 */}
            <div className="flex items-center gap-6 text-sm text-muted-foreground pt-2">
              <div className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                <span>{formatNumber(article.readCount)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Heart className="h-4 w-4" />
                <span>{formatNumber(article.likeCount)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4" />
                <span>{formatNumber(article.commentCount)}</span>
              </div>
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  )
}

