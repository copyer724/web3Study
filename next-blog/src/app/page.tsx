import { Header } from '@/components/Header'
import { Sidebar } from '@/components/Sidebar'
import { ArticleCard } from '@/components/ArticleCard'
import { mockArticles } from '@/lib/data'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-6 h-[calc(100vh-4rem)]">
        <div className="flex gap-6 items-start h-full">
          {/* 主内容区 */}
          <main className="flex-1 space-y-4 max-w-4xl h-full overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            {/* 文章列表 */}
            <div className="space-y-4">
              {mockArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {/* 加载更多 */}
            <div className="flex justify-center pt-6">
              <button className="px-6 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                加载更多
              </button>
            </div>
          </main>

          {/* 侧边栏 - 固定定位 */}
          <aside className="w-80 hidden lg:block shrink-0">
            <Sidebar />
          </aside>
        </div>
      </div>
    </div>
  )
}
