import { Suspense } from "react";
import { TagManagerSkeleton } from "../../../../components/skeleton";
import { TagManagerClient } from "./client";
import { getCategories } from "@/lib/api/actions";

export async function TagManager() {
  return (
    <Suspense fallback={<TagManagerSkeleton />}>
      <TagManagerContent />
    </Suspense>
  );
}

async function TagManagerContent() {
  const res = await getCategories();
  if (res.error) {
    return <div>获取分类失败</div>;
  }
  const tags = res.data || [];
  return <TagManagerClient initialTags={tags} />;
}
