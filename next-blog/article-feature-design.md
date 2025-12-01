# 文章管理功能设计文档

## 一、功能概述

实现文章的**新增**、**编辑**和**详情查看**功能，支持富文本编辑、多分类选择和代码高亮显示。

---

## 二、技术选型

### 2.1 富文本编辑器选择

**推荐方案：Tiptap**

**选择理由：**
1. ✅ **现代化架构**：基于 ProseMirror，功能强大且可扩展
2. ✅ **React 友好**：提供完整的 React 组件和 Hooks
3. ✅ **TypeScript 支持**：完整的类型定义
4. ✅ **轻量级**：按需引入扩展，体积可控
5. ✅ **代码块支持**：内置代码块扩展，易于集成代码高亮
6. ✅ **Markdown 兼容**：支持 Markdown 输入和导出
7. ✅ **活跃维护**：社区活跃，文档完善

**备选方案：**
- **Quill**：功能丰富但体积较大，React 集成稍复杂
- **Draft.js**：Facebook 出品，但学习曲线陡峭
- **React-Quill**：Quill 的 React 封装，但 TypeScript 支持一般

**安装依赖：**
```bash
pnpm add @tiptap/react @tiptap/starter-kit @tiptap/extension-code-block-lowlight lowlight
```

### 2.2 代码高亮方案

**推荐方案：lowlight（基于 highlight.js）**

**选择理由：**
1. ✅ **Tiptap 官方推荐**：与 Tiptap 完美集成
2. ✅ **支持语言多**：支持 190+ 种编程语言
3. ✅ **主题丰富**：提供多种代码高亮主题
4. ✅ **性能优秀**：按需加载语言包

**安装依赖：**
```bash
pnpm add lowlight
```

**查看时渲染方案：**
- 使用 `react-syntax-highlighter` 或 `highlight.js` 的 React 组件
- 从 Tiptap JSON 中提取代码块，单独渲染

---

## 三、数据库设计调整

### 3.1 问题分析

当前数据库设计中，`articles` 表的 `category_id` 字段为单分类（BIGINT），但需求要求**多分类选择**。

### 3.2 解决方案

**方案一：创建文章-分类关联表（推荐）⭐**

创建 `article_categories` 中间表，实现多对多关系：

```sql
-- 文章-分类关联表
CREATE TABLE article_categories (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  article_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  UNIQUE KEY (article_id, category_id)  -- 防止重复关联
);

-- 索引
CREATE INDEX idx_article_id ON article_categories(article_id);
CREATE INDEX idx_category_id ON article_categories(category_id);
```

**优点：**
- ✅ 符合数据库范式设计
- ✅ 查询灵活，易于统计
- ✅ 扩展性好

**方案二：使用 JSON 数组字段**

在 `articles` 表中使用 JSON 类型存储分类ID数组：

```sql
ALTER TABLE articles 
ADD COLUMN category_ids JSON DEFAULT '[]';
```

**优点：**
- ✅ 实现简单，无需额外表
- ✅ 查询单篇文章时性能好

**缺点：**
- ❌ 查询某个分类下的文章较复杂
- ❌ 统计分类文章数需要额外处理

**推荐使用方案一**，更符合数据库设计规范。

### 3.3 数据库字段说明

**articles 表调整：**
- 保留 `category_id` 字段（可选，用于主分类，便于快速查询）
- 或移除 `category_id`，完全使用关联表

**建议：**
- 保留 `category_id` 作为**主分类**（第一个选择的分类）
- 使用 `article_categories` 表存储**所有分类**

---

## 四、API 设计

### 4.1 文章列表 API

**路径：** `GET /api/article/list`

**查询参数：**
- `page`: 页码（默认 1）
- `pageSize`: 每页数量（默认 10）
- `categoryId`: 分类ID（可选，筛选特定分类）

**响应：**
```typescript
{
  code: 0,
  data: {
    list: Article[],
    total: number,
    page: number,
    pageSize: number
  }
}

interface Article {
  id: number
  title: string
  excerpt: string
  content: string  // Tiptap JSON 格式
  categories: Category[]  // 分类列表
  authorId: number
  likeCount: number
  commentCount: number
  favoriteCount: number
  createdAt: string
  updatedAt: string
}
```

### 4.2 文章详情 API

**路径：** `GET /api/article/[id]`

**响应：**
```typescript
{
  code: 0,
  data: ArticleDetail
}

interface ArticleDetail extends Article {
  // 包含完整内容
}
```

### 4.3 创建文章 API

**路径：** `POST /api/article/create`

**请求体：**
```typescript
{
  title: string
  content: string  // Tiptap JSON 格式
  categoryIds: number[]  // 分类ID数组
  excerpt?: string  // 可选，自动从内容提取
}
```

**响应：**
```typescript
{
  code: 0,
  data: {
    id: number
  }
}
```

### 4.4 更新文章 API

**路径：** `PUT /api/article/[id]`

**请求体：**
```typescript
{
  title: string
  content: string
  categoryIds: number[]
  excerpt?: string
}
```

**响应：**
```typescript
{
  code: 0,
  msg: '更新成功'
}
```

### 4.5 删除文章 API

**路径：** `DELETE /api/article/[id]`

**响应：**
```typescript
{
  code: 0,
  msg: '删除成功'
}
```

### 4.6 获取分类列表 API（已有）

**路径：** `GET /api/category`

**响应：**
```typescript
{
  code: 0,
  data: Category[]
}

interface Category {
  id: number
  name: string
  order: number
  articleCount: number
  createdAt: string
  updatedAt: string
}
```

---

## 五、前端页面设计

### 5.1 页面路由结构

```
/article
  ├── page.tsx                    # 文章列表页（已有）
  ├── create/
  │   └── page.tsx               # 新增文章页
  └── [id]/
      ├── page.tsx               # 文章详情页
      └── edit/
          └── page.tsx           # 编辑文章页（已有文件）
```

### 5.2 新增/编辑页面组件结构

```
ArticleEditor (新增/编辑共用)
├── ArticleHeader
│   ├── TitleInput              # 文章标题输入
│   └── CategorySelector        # 多选分类选择器
├── TiptapEditor                # 富文本编辑器
│   ├── Toolbar                 # 工具栏
│   └── EditorContent           # 编辑器内容区
└── ArticleFooter
    ├── SaveButton              # 保存按钮
    └── CancelButton            # 取消按钮
```

### 5.3 详情页组件结构

```
ArticleDetail
├── ArticleHeader
│   ├── Title                   # 文章标题
│   ├── MetaInfo                # 作者、时间、分类等
│   └── Actions                 # 点赞、收藏等操作
├── ArticleContent
│   └── RichTextRenderer        # 富文本渲染器（支持代码高亮）
└── ArticleFooter
    └── Comments                # 评论区域（后续实现）
```

### 5.4 关键组件设计

#### 5.4.1 TiptapEditor 组件

**功能：**
- 富文本编辑
- 工具栏（加粗、斜体、标题、列表、代码块、链接等）
- 代码块编辑（支持语言选择）
- 自动保存草稿（可选）

**Props：**
```typescript
interface TiptapEditorProps {
  content?: string  // Tiptap JSON 字符串
  onChange?: (content: string) => void
  placeholder?: string
}
```

#### 5.4.2 CategorySelector 组件

**功能：**
- 多选分类
- 显示已选分类
- 支持删除已选分类

**Props：**
```typescript
interface CategorySelectorProps {
  selectedIds: number[]
  onChange: (ids: number[]) => void
}
```

#### 5.4.3 RichTextRenderer 组件

**功能：**
- 渲染 Tiptap JSON 内容
- 代码块高亮显示
- 响应式样式

**Props：**
```typescript
interface RichTextRendererProps {
  content: string  // Tiptap JSON 字符串
}
```

---

## 六、实现细节

### 6.1 富文本编辑器配置

**Tiptap 扩展配置：**
```typescript
import StarterKit from '@tiptap/starter-kit'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { lowlight } from 'lowlight'

// 常用语言
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'
import css from 'highlight.js/lib/languages/css'
import html from 'highlight.js/lib/languages/xml'

lowlight.registerLanguage('javascript', javascript)
lowlight.registerLanguage('typescript', typescript)
lowlight.registerLanguage('python', python)
lowlight.registerLanguage('java', java)
lowlight.registerLanguage('css', css)
lowlight.registerLanguage('html', html)
```

**工具栏功能：**
- 标题（H1, H2, H3）
- 加粗、斜体、删除线
- 有序列表、无序列表
- 代码块、行内代码
- 链接、图片（可选）
- 引用块
- 水平分割线

### 6.2 代码高亮实现

**编辑时：**
- 使用 Tiptap 的 `CodeBlockLowlight` 扩展
- 支持语言选择下拉框

**查看时：**
- 解析 Tiptap JSON，提取代码块节点
- 使用 `react-syntax-highlighter` 或 `lowlight` 渲染
- 应用代码高亮主题（如 GitHub、VS Code 等）

### 6.3 数据存储格式

**内容存储：**
- 使用 Tiptap 的 JSON 格式存储到数据库
- 优点：结构化数据，易于解析和渲染
- 格式示例：
```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "这是一段文字"
        }
      ]
    },
    {
      "type": "codeBlock",
      "attrs": {
        "language": "javascript"
      },
      "content": [
        {
          "type": "text",
          "text": "console.log('Hello World');"
        }
      ]
    }
  ]
}
```

**摘要提取：**
- 从内容中提取前 200 个字符作为摘要
- 去除 Markdown 语法标记
- 如果内容为空，使用默认摘要

### 6.4 表单验证

使用 `zod` 进行表单验证：

```typescript
import { z } from 'zod'

export const articleSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200字符'),
  content: z.string().min(1, '内容不能为空'),
  categoryIds: z.array(z.number()).min(1, '至少选择一个分类'),
  excerpt: z.string().optional()
})
```

### 6.5 错误处理

- 网络错误：显示友好的错误提示
- 验证错误：在表单字段下方显示错误信息
- 保存失败：提示用户重试

---

## 七、UI/UX 设计建议

### 7.1 编辑器样式

- **工具栏**：固定在顶部，滚动时保持可见
- **编辑区**：最小高度 500px，支持全屏编辑
- **代码块**：深色主题，行号显示（可选）
- **响应式**：移动端优化工具栏布局

### 7.2 交互流程

**新增文章：**
1. 点击"写文章"按钮 → 跳转到 `/article/create`
2. 填写标题、选择分类
3. 编辑内容
4. 点击"发布" → 保存到数据库 → 跳转到详情页

**编辑文章：**
1. 在详情页点击"编辑" → 跳转到 `/article/[id]/edit`
2. 加载现有数据（标题、分类、内容）
3. 修改内容
4. 点击"保存" → 更新数据库 → 跳转回详情页

**查看详情：**
1. 点击文章卡片 → 跳转到 `/article/[id]`
2. 渲染文章内容（支持代码高亮）
3. 显示分类标签、发布时间等信息

### 7.3 加载状态

- 编辑器加载：显示骨架屏
- 保存中：按钮显示 loading 状态，禁用操作
- 数据加载：显示加载动画

---

## 八、文件结构

```
src/
├── app/
│   └── article/
│       ├── page.tsx                    # 列表页
│       ├── create/
│       │   └── page.tsx               # 新增页
│       └── [id]/
│           ├── page.tsx               # 详情页
│           └── edit/
│               └── page.tsx           # 编辑页
├── components/
│   └── article/
│       ├── TiptapEditor.tsx           # 富文本编辑器
│       ├── CategorySelector.tsx       # 分类选择器
│       ├── RichTextRenderer.tsx       # 富文本渲染器
│       ├── CodeBlock.tsx              # 代码块组件（高亮）
│       └── ArticleEditor.tsx          # 编辑器容器组件
└── lib/
    └── api/
        └── article.ts                 # 文章相关 API
```

---

## 九、开发步骤建议

### Phase 1: 基础准备
1. ✅ 安装依赖（Tiptap、lowlight 等）
2. ✅ 调整数据库结构（创建 article_categories 表）
3. ✅ 实现文章相关 API（创建、更新、查询、删除）

### Phase 2: 编辑器实现
1. ✅ 实现 TiptapEditor 组件
2. ✅ 配置工具栏和扩展
3. ✅ 实现代码块编辑功能

### Phase 3: 页面实现
1. ✅ 实现新增文章页面
2. ✅ 实现编辑文章页面
3. ✅ 实现详情页（富文本渲染）
4. ✅ 实现代码高亮显示

### Phase 4: 优化和测试
1. ✅ 表单验证和错误处理
2. ✅ 加载状态和用户体验优化
3. ✅ 响应式适配
4. ✅ 测试各种场景

---

## 十、注意事项

1. **内容安全**：富文本内容需要做 XSS 防护，Tiptap 默认会处理
2. **性能优化**：大文章内容考虑分页或虚拟滚动
3. **草稿保存**：可考虑实现自动保存草稿功能（localStorage）
4. **图片上传**：如需支持图片，需要实现图片上传功能
5. **Markdown 导入**：可考虑支持 Markdown 格式导入
6. **代码主题**：提供多个代码高亮主题供用户选择（可选）

---

## 十一、参考资源

- [Tiptap 官方文档](https://tiptap.dev/)
- [lowlight 文档](https://github.com/wooorm/lowlight)
- [React Syntax Highlighter](https://github.com/react-syntax-highlighter/react-syntax-highlighter)
- [Tiptap React 示例](https://tiptap.dev/docs/editor/getting-started/install/react)

---

## 总结

本设计文档涵盖了文章管理功能的完整实现方案，包括技术选型、数据库设计、API 设计、前端页面设计和实现细节。建议按照开发步骤逐步实现，确保每个阶段的功能完整性和稳定性。

