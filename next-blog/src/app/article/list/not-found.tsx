import { FileText, PenTool, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[500px] py-16 overflow-hidden">
      {/* 装饰性背景元素 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* 主要内容 */}
      <div className="relative z-10 flex flex-col items-center space-y-8 animate-in fade-in-50 duration-700">
        {/* 图标区域 - 带动画效果 */}
        <div className="relative">
          {/* 外层装饰圆环 */}
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-spin-slow" />
          
          {/* 图标容器 */}
          <div className="relative h-32 w-32 rounded-full bg-gradient-to-br from-primary/10 via-primary/5 to-transparent flex items-center justify-center backdrop-blur-sm">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-transparent opacity-50 animate-pulse" />
            <FileText className="h-16 w-16 text-primary relative z-10 animate-bounce-slow" />
          </div>

          {/* 装饰性小图标 */}
          <div className="absolute -top-2 -right-2 animate-float">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="absolute -bottom-2 -left-2 animate-float-delay">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center backdrop-blur-sm">
              <PenTool className="h-4 w-4 text-primary" />
            </div>
          </div>
        </div>

        {/* 文字内容 */}
        <div className="space-y-4 text-center max-w-md">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            还没有文章呢
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            开始你的创作之旅吧！写下第一篇文章，分享你的想法和见解。
          </p>
        </div>

        {/* 操作按钮 */}
        <Link href="/article/create">
          <Button 
            size="lg" 
            className="group relative overflow-hidden bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <span className="relative z-10 flex items-center gap-2">
              <PenTool className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
              创建第一篇文章
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
