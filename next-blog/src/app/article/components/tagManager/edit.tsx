"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, X, Pencil } from "lucide-react";
import { Tag } from "@/apis/types"

interface TagEditProps {
  tags: Tag[];
  onAddTag: (tagName: string) => void;
  onEditTag: (id: number, name: string) => void;
  onDeleteTag: (id: number) => void;
}

export function TagEdit({ tags, onAddTag, onEditTag, onDeleteTag }: TagEditProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [tagName, setTagName] = useState("");
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  const handleOpenAddDialog = () => {
    setDialogMode("add");
    setTagName("");
    setEditingTag(null);
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (tag: Tag) => {
    setDialogMode("edit");
    setTagName(tag.name);
    setEditingTag(tag);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setTagName("");
    setEditingTag(null);
  };

  const handleSubmit = () => {
    const trimmedName = tagName.trim();
    if (!trimmedName) {
      toast.warning("标签名称不能为空");
      return;
    }

    // 检查标签是否已存在
    const isDuplicate = tags.some((tag) => {
      const nameMatch = tag.name.toLowerCase() === trimmedName.toLowerCase();
      if (dialogMode === "edit" && editingTag) {
        // 编辑模式下，排除当前编辑的标签
        return nameMatch && tag.id !== editingTag.id;
      }
      return nameMatch;
    });

    if (isDuplicate) {
      toast.warning("标签已存在");
      return;
    }

    if (dialogMode === "add") {
      onAddTag(trimmedName);
    } else if (dialogMode === "edit" && editingTag) {
      onEditTag(editingTag.id, trimmedName);
    }

    handleCloseDialog();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <>
      <div className="space-y-3">
        {/* 标签列表 */}
        {tags.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            暂无标签，点击下方按钮添加
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="group flex items-center gap-1.5 px-3 py-1.5 text-sm font-normal transition-all border cursor-default hover:bg-accent"
              >
                <span className="flex-1">{tag.name}</span>
                {tag.articleCount > 0 && (
                  <span className="text-xs opacity-60 bg-background/50 px-1.5 py-0.5 rounded">
                    {tag.articleCount}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleOpenEditDialog(tag)}
                  className="ml-0.5 h-auto w-auto p-0.5 rounded-full hover:bg-primary hover:text-primary-foreground"
                  aria-label={`编辑标签 ${tag.name}`}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDeleteTag(tag.id)}
                  className="ml-0.5 h-auto w-auto p-0.5 rounded-full hover:bg-destructive hover:text-destructive-foreground"
                  aria-label={`删除标签 ${tag.name}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}

        {/* 提示 */}
        {tags.length > 0 && (
          <div className="text-xs text-muted-foreground pt-2 border-t">
            提示：点击标签上的 ✏️ 可编辑，× 可删除
          </div>
        )}

        {/* 添加按钮 */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleOpenAddDialog}
          className="w-full h-9"
        >
          <Plus className="mr-2 h-4 w-4" />
          添加标签
        </Button>
      </div>

      {/* 新增/编辑弹窗 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? "添加标签" : "编辑标签"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "add"
                ? "输入标签名称，按 Enter 确认"
                : "修改标签名称，按 Enter 确认"}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请输入标签名称"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={!tagName.trim()}>
              {dialogMode === "add" ? "添加" : "保存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
