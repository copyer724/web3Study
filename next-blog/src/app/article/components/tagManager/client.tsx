"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Edit2, Check } from "lucide-react";
import { toast } from "sonner";
import { TagEdit } from "./edit";
import { TagCard } from './card'

import { categoryApi } from "@/apis/clients/category"
import { Tag } from '@/apis/types'

interface TagManagerClientProps {
  initialTags: Tag[];
}

export function TagManagerClient({ initialTags }: TagManagerClientProps) {
  const [tags, setTags] = useState<Tag[]>(initialTags);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleAddTag = (tagName: string) => {
    categoryApi.add(tagName).then(res => {
      if (res.code === 0) {
        setTags([...tags, res.data!]);
        toast.success("添加标签成功");
      } else {
        console.error("添加标签失败:", res.msg);
        toast.error("添加标签失败");
      }
    }).catch(err => {
      console.error("添加标签失败:", err);
      toast.error("添加标签失败");
    });


  };

  const handleEditTag = (id: number, name: string) => {
    categoryApi.update(id, name).then(res => {
      if (res.code === 0) {
        setTags(tags.map(tag => tag.id === id ? res.data! : tag));
        toast.success("编辑标签成功");
      } else {
        console.error("编辑标签失败:", res.msg);
        toast.error("编辑标签失败");
      }
    }).catch(err => {
      console.error("编辑标签失败:", err);
      toast.error("编辑标签失败");
    });
  };

  const handleDeleteTag = (id: number) => {
    categoryApi.delete({ id }).then(res => {
      if (res.code === 0) {
        toast.success("删除标签成功");
        setTags(tags.filter(tag => tag.id !== id));
      } else {
        console.error("删除标签失败:", res.msg);
        toast.error("删除标签失败");
      }
    }).catch(err => {
      console.error("删除标签失败:", err);
      toast.error("删除标签失败");
    });
  };

  const handleTagClick = (tag: Tag) => {
    if (!isEditMode) {
      // TODO: 跳转到标签页面或过滤文章
      console.log("点击标签:", tag.name);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>标签管理</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditMode(!isEditMode)}
            className="h-8 w-8 p-0"
            title={isEditMode ? "退出编辑模式" : "进入编辑模式"}
          >
            {isEditMode ? (
              <Check className="h-4 w-4" />
            ) : (
              <Edit2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isEditMode ? (
          <TagEdit
            tags={tags}
            onAddTag={handleAddTag}
            onEditTag={handleEditTag}
            onDeleteTag={handleDeleteTag}
          />
        ) : (
          <TagCard tags={tags} onTagClick={handleTagClick} />
        )}
      </CardContent>
    </Card>
  );
}
