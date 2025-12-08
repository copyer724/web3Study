'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { articleSchema, ArticleFormType } from '@/apis/zodSchema'
// import { articleApi } from '@/apis'
import { TiptapEditor } from '@/app/article/components/article/TiptapEditor'
import { CategorySelector } from '@/app/article/components/article/CategorySelector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'

export default function CreateArticlePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState('')

  const form = useForm<ArticleFormType>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      categoryIds: [],
    },
  })

  const onSubmit = async (data: ArticleFormType) => {
    if (!content) {
      toast.error('请填写文章内容')
      return
    }

    try {
      setLoading(true)
      // const res = await articleApi.create({
      //   ...data,
      //   categoryIds: data.categoryIds || [],
      //   content,
      // })

      // if (res.code === 0) {
      //   toast.success('文章创建成功')
      //   router.replace(`/article/${res.data?.id}`)
      // }
    } catch (error: any) {
      console.error('创建文章失败:', error)
      toast.error(error?.message || '创建文章失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 固定头部 */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>返回</span>
              </Button>
              <div className="h-6 w-px bg-border" />
              <h1 className="text-2xl font-bold">文章创建</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                取消
              </Button>
              <Button
                onClick={form.handleSubmit(onSubmit)}
                disabled={loading}
              >
                <Save className="h-4 w-4 mr-2" />
                {loading ? '发布中...' : '发布文章'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-5xl">

        {/* 表单 */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* 标题 */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    文章标题 <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="请输入文章标题"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 摘要 */}
            <FormField
              control={form.control}
              name="excerpt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    文章摘要 <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="请输入文章摘要（最多500字符）"
                      rows={4}
                      maxLength={500}
                      {...field}
                    >
                    </Textarea>
                  </FormControl>
                  <FormMessage />
                  <div className="text-xs text-muted-foreground text-right">
                    {field.value?.length || 0}/500
                  </div>
                </FormItem>
              )}
            />
            {/* 分类 */}
            <FormField
              control={form.control}
              name="categoryIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    文章分类
                  </FormLabel>
                  <FormControl>
                    <CategorySelector
                      selectedIds={field.value || []}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 内容 */}
            <div className="space-y-2">
              <Label>
                文章内容 <span className="text-destructive">*</span>
              </Label>
              <TiptapEditor
                content={content}
                onChange={(newContent) => {
                  setContent(newContent)
                  form.setValue('content', newContent)
                }}
              />
              {form.formState.errors.content && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.content.message}
                </p>
              )}
            </div>

          </form>
        </Form>
      </div>
    </div>
  )
}

