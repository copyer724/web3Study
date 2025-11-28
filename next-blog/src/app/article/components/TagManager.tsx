'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Plus, X, Edit2, Check } from 'lucide-react'

interface Tag {
  name: string
  count: number
}

interface TagManagerProps {
  initialTags: Tag[]
}

export function TagManager({ initialTags }: TagManagerProps) {
  const [tags, setTags] = useState<Tag[]>(initialTags)
  const [newTagName, setNewTagName] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const handleAddTag = () => {
    const trimmedName = newTagName.trim()
    if (!trimmedName) return
    
    // 检查标签是否已存在
    if (tags.some(tag => tag.name.toLowerCase() === trimmedName.toLowerCase())) {
      setNewTagName('')
      setIsAdding(false)
      return
    }

    // 添加新标签
    setTags([...tags, { name: trimmedName, count: 0 }])
    setNewTagName('')
    setIsAdding(false)
  }

  const handleDeleteTag = (tagName: string) => {
    setTags(tags.filter(tag => tag.name !== tagName))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddTag()
    } else if (e.key === 'Escape') {
      setNewTagName('')
      setIsAdding(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">标签管理</CardTitle>
          <div className="flex items-center gap-2">
            {isEditMode ? (
              <>
                {!isAdding && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdding(true)}
                    className="h-8 w-8 p-0"
                    title="添加标签"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsEditMode(false)
                    setIsAdding(false)
                    setNewTagName('')
                  }}
                  className="h-8 w-8 p-0"
                  title="退出编辑模式"
                >
                  <Check className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditMode(true)}
                className="h-8 w-8 p-0"
                title="进入编辑模式"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 标签列表 */}
        {tags.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            {isEditMode ? '暂无标签，点击上方 + 号添加' : '暂无标签'}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag.name}
                variant="secondary"
                className={`group flex items-center gap-1.5 px-3 py-1.5 text-sm font-normal transition-all border ${
                  isEditMode
                    ? 'cursor-default hover:bg-destructive/10 hover:border-destructive/50'
                    : 'cursor-pointer hover:bg-primary hover:text-primary-foreground'
                }`}
              >
                <span className="flex-1">{tag.name}</span>
                {tag.count > 0 && (
                  <span className="text-xs opacity-60 bg-background/50 px-1.5 py-0.5 rounded">
                    {tag.count}
                  </span>
                )}
                {isEditMode && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTag(tag.name)}
                    className="ml-0.5 h-auto w-auto p-0.5 rounded-full hover:bg-destructive hover:text-destructive-foreground"
                    aria-label={`删除标签 ${tag.name}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </Badge>
            ))}
          </div>
        )}

        {/* 添加标签输入框 */}
        {isEditMode && isAdding && (
          <div className="flex gap-2 pt-3 border-t animate-in fade-in slide-in-from-top-2">
            <Input
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入标签名称，按 Enter 确认"
              autoFocus
              className="h-9 text-sm"
            />
            <div className="flex gap-1">
              <Button
                size="sm"
                onClick={handleAddTag}
                className="h-9 px-3"
                disabled={!newTagName.trim()}
              >
                添加
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNewTagName('')
                  setIsAdding(false)
                }}
                className="h-9 px-3"
              >
                取消
              </Button>
            </div>
          </div>
        )}
        
        {/* 编辑模式提示 */}
        {isEditMode && !isAdding && tags.length > 0 && (
          <div className="text-xs text-muted-foreground pt-2 border-t">
            提示：点击标签上的 × 可删除，点击 + 号可添加
          </div>
        )}
      </CardContent>
    </Card>
  )
}

