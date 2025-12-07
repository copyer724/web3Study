import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-6 h-[calc(100vh-4rem)]">
        <div className="flex gap-6 items-start h-full">
          {/* 主内容区 */}
          <main className="flex-1 space-y-4 max-w-4xl h-full overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            {children}
          </main>

          {/* 侧边栏 - 固定定位 */}
          <aside className="w-80 hidden lg:block shrink-0">
            <Sidebar />
          </aside>
        </div>
      </div>
    </div>
  );
}
