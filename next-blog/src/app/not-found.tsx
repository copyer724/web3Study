import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] text-center">
          <Card className="w-full max-w-md border-2">
            <CardContent className="pt-12 pb-8 px-8">
              {/* 404 数字 */}
              <div className="mb-6">
                <h1 className="text-8xl font-bold text-primary mb-2">404</h1>
                <div className="h-1 w-24 bg-primary mx-auto rounded-full" />
              </div>

              {/* 错误信息 */}
              <div className="mb-8 space-y-2">
                <h2 className="text-2xl font-semibold">页面未找到</h2>
                <p className="text-muted-foreground">
                  抱歉，您访问的页面不存在或已被移除
                </p>
              </div>

              {/* 操作按钮 */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="default" className="w-full sm:w-auto">
                  <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    返回首页
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 装饰性元素 */}
          <div className="mt-12 text-sm text-muted-foreground">
            <p>如果您认为这是一个错误，请联系我们</p>
          </div>
        </div>
      </div>
    </div>
  )
}

