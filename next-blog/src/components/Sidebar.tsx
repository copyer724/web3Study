import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { TagManager } from '@/components/TagManager'
import { hotTags } from '@/lib/data'

export function Sidebar() {
  return (
    <aside className="space-y-6">
      {/* 个人卡片 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=blog" alt="博主" />
              <AvatarFallback>博主</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">个人博客</h3>
              <p className="text-sm text-muted-foreground mt-1">
                分享前端技术、全栈开发经验
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold">6</div>
                <div className="text-muted-foreground">文章</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">{hotTags.length}</div>
                <div className="text-muted-foreground">标签</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 标签管理 */}
      <TagManager initialTags={hotTags} />
    </aside>
  )
}

