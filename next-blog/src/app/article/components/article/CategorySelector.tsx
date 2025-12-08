'use client'

import { useState, useEffect } from 'react'
import { categoryApi } from '@/apis/clients/category'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { X, Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { Tag } from '@/apis/types'

interface CategorySelectorProps {
  selectedIds: number[]
  onChange: (ids: number[]) => void
  className?: string
}

export function CategorySelector({
  selectedIds,
  onChange,
  className
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setLoading(true)
      const res = await categoryApi.list()
      if (res.code === 0 && res.data) {
        setCategories(res.data)
      }
    } catch (error) {
      console.error('加载分类失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (categoryId: number) => {
    if (!selectedIds.includes(categoryId)) {
      onChange([...selectedIds, categoryId])
    }
  }

  const handleRemove = (categoryId: number) => {
    onChange(selectedIds.filter(id => id !== categoryId))
  }

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('请输入分类名称')
      return
    }

    // 检查分类是否已存在
    if (categories.some(c => c.name === newCategoryName.trim())) {
      toast.error('该分类已存在')
      return
    }

    try {
      setCreating(true)
      const res = await categoryApi.add(newCategoryName.trim())
      if (res.code === 0 && res.data) {
        toast.success('分类创建成功')
        // 刷新分类列表
        await loadCategories()
        // 自动选中新创建的分类
        const newCategoryId = res.data.id
        handleSelect(newCategoryId)
        // 重置表单并关闭对话框
        setNewCategoryName('')
        setDialogOpen(false)
      }
    } catch (error: any) {
      console.error('创建分类失败:', error)
      toast.error(error?.message || '创建分类失败')
    } finally {
      setCreating(false)
    }
  }

  const getCategoryName = (id: number) => {
    return categories.find(c => c.id === id)?.name || ''
  }

  const availableCategories = categories.filter(c => !selectedIds.includes(c.id))

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-medium text-muted-foreground">分类：</span>
        
        {/* 已选分类 */}
        {selectedIds.map(id => (
          <Badge key={id} variant="secondary" className="gap-1">
            {getCategoryName(id)}
            <button
              type="button"
              onClick={() => handleRemove(id)}
              className="ml-1 hover:bg-muted rounded-full p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}

        {/* 添加分类下拉菜单 */}
        {!loading && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                + 添加分类
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[300px] overflow-y-auto w-48">
              {availableCategories.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  没有更多分类
                </div>
              ) : (
                availableCategories.map(category => (
                  <DropdownMenuItem
                    key={category.id}
                    onClick={() => handleSelect(category.id)}
                  >
                    {category.name}
                  </DropdownMenuItem>
                ))
              )}
              <DropdownMenuSeparator />
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault()
                      setDialogOpen(true)
                    }}
                    className="cursor-pointer"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    创建新分类
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>创建新分类</DialogTitle>
                    <DialogDescription>
                      输入分类名称，创建后会自动选中该分类
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="category-name">
                        分类名称 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="category-name"
                        placeholder="请输入分类名称"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleCreateCategory()
                          }
                        }}
                        maxLength={50}
                        autoFocus
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDialogOpen(false)
                        setNewCategoryName('')
                      }}
                    >
                      取消
                    </Button>
                    <Button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={creating || !newCategoryName.trim()}
                    >
                      {creating ? '创建中...' : '创建'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  )
}

