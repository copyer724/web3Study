import { notFound } from "next/navigation";
import { ArticleCard } from "../components/article/ArticleCard";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/apis/actions/article";

export default async function Home() {
  const articleRes = await getArticles();

  if (articleRes.data?.length === 0) {
    notFound();
  }

  return (
    <main className="flex-1 space-y-4 max-w-4xl h-full overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
      {/* 文章列表 */}
      <div className="space-y-4">
        {articleRes.data?.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>

      {/* 加载更多 */}
      <div className="flex justify-center pt-6">
        <Button variant="ghost" size="sm">
          加载更多
        </Button>
      </div>
    </main>
  );
}
