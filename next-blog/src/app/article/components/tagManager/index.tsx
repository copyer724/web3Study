import { Suspense } from "react";
import { TagManagerSkeleton } from "@/components/skeleton";
import { TagManagerClient } from "./client";
import { getCategories } from "@/apis/actions/category";

export async function TagManager() {
  return (
    <Suspense fallback={<TagManagerSkeleton />}>
      <TagManagerContent />
    </Suspense>
  );
}

async function TagManagerContent() {
  const res = await getCategories();
  if (!res.success) {
    return <div>获取分类失败</div>;
  }
  const tags = res.data || [];
  return <TagManagerClient initialTags={tags} />;
}
