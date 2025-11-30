'use client'

import { Badge } from '@/components/ui/badge'

export interface Tag {
  id: number;
  name: string;
  order: number;
  created_at: string;
  updated_at: string;
  articleCount: number
}

interface TagCardProps {
  tags: Tag[]
  onTagClick?: (tag: Tag) => void
}

export function TagCard({ tags, onTagClick }: TagCardProps) {
  if (tags.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        暂无标签
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Badge
          key={tag.name}
          variant="secondary"
          className="group flex items-center gap-1.5 px-3 py-1.5 text-sm font-normal transition-all border cursor-pointer hover:bg-primary hover:text-primary-foreground"
          onClick={() => onTagClick?.(tag)}
        >
          <span className="flex-1">{tag.name}</span>
          {tag.articleCount > 0 && (
            <span className="text-xs opacity-60 bg-background/50 px-1.5 py-0.5 rounded">
              {tag.articleCount}
            </span>
          )}
        </Badge>
      ))}
    </div>
  )
}

