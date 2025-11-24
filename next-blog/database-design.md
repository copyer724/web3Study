# 个人博客数据库设计文档（简化版）

## 概述

本文档描述个人博客系统的数据库表结构设计，支持文章管理、评论、点赞、收藏、分类功能。

## 数据库表设计

### 1. 用户表 (users)

存储博主信息（个人博客只有一个博主）。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 用户名 |
| password | VARCHAR(255) | NOT NULL | 密码 |
| nickname | VARCHAR(50) | | 昵称 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (username)

---

### 2. 分类表 (categories)

存储文章分类。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 分类ID |
| name | VARCHAR(50) | UNIQUE, NOT NULL | 分类名称 |
| description | VARCHAR(255) | | 分类描述 |
| sort_order | INT | DEFAULT 0 | 排序顺序 |
| article_count | INT | DEFAULT 0 | 文章数量（冗余字段） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (name)
- INDEX (sort_order)

---

### 3. 文章表 (articles)

存储博客文章信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 文章ID |
| title | VARCHAR(200) | NOT NULL | 文章标题 |
| excerpt | TEXT | | 文章摘要 |
| content | LONGTEXT | NOT NULL | 文章内容（Markdown） |
| author_id | BIGINT | NOT NULL, FOREIGN KEY | 作者ID（关联users表） |
| category_id | BIGINT | FOREIGN KEY | 分类ID（关联categories表） |
| like_count | INT | DEFAULT 0 | 点赞数（冗余字段） |
| comment_count | INT | DEFAULT 0 | 评论数（冗余字段） |
| favorite_count | INT | DEFAULT 0 | 收藏数（冗余字段） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- INDEX (author_id)
- INDEX (category_id)
- INDEX (created_at)
- FULLTEXT INDEX (title, content) -- 全文搜索

**外键：**
- FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
- FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL

---

### 4. 评论表 (comments)

存储文章评论（支持回复）。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 评论ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| parent_id | BIGINT | FOREIGN KEY | 父评论ID（用于回复，NULL表示顶级评论） |
| nickname | VARCHAR(50) | NOT NULL | 昵称 |
| content | TEXT | NOT NULL | 评论内容 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- INDEX (article_id)
- INDEX (parent_id)
- INDEX (created_at)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
- FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE

---

### 5. 点赞表 (likes)

存储用户对文章的点赞记录。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 点赞ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (ip_address, article_id) -- 防止重复点赞
- INDEX (article_id)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE

**说明：**
- 使用 IP 地址识别用户，防止重复点赞

---

### 6. 收藏表 (favorites)

存储用户收藏文章记录。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 收藏ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (ip_address, article_id) -- 防止重复收藏
- INDEX (article_id)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE

**说明：**
- 使用 IP 地址识别用户，防止重复收藏

---

## 数据库关系图

```
users (1) ──< (N) articles >── (N) categories
              │
              ├──< (N) comments
              │     │
              │     └──< (N) comments (parent_id)
              │
              ├──< (N) likes
              │
              └──< (N) favorites
```

---

## 核心功能实现说明

### 1. 点赞功能

**点赞文章：**
```sql
-- 检查是否已点赞
SELECT * FROM likes 
WHERE ip_address = ? AND article_id = ?;

-- 添加点赞
INSERT INTO likes (article_id, ip_address) 
VALUES (?, ?);

-- 更新文章点赞数
UPDATE articles SET like_count = like_count + 1 WHERE id = ?;
```

**取消点赞：**
```sql
DELETE FROM likes 
WHERE ip_address = ? AND article_id = ?;

UPDATE articles SET like_count = like_count - 1 WHERE id = ?;
```

### 2. 收藏功能

**收藏文章：**
```sql
-- 检查是否已收藏
SELECT * FROM favorites 
WHERE ip_address = ? AND article_id = ?;

-- 添加收藏
INSERT INTO favorites (article_id, ip_address) 
VALUES (?, ?);

-- 更新文章收藏数
UPDATE articles SET favorite_count = favorite_count + 1 WHERE id = ?;
```

**取消收藏：**
```sql
DELETE FROM favorites 
WHERE ip_address = ? AND article_id = ?;

UPDATE articles SET favorite_count = favorite_count - 1 WHERE id = ?;
```

### 3. 评论功能

**添加评论：**
```sql
INSERT INTO comments (article_id, parent_id, nickname, email, content, ip_address) 
VALUES (?, ?, ?, ?, ?, ?);

-- 更新文章评论数
UPDATE articles SET comment_count = comment_count + 1 WHERE id = ?;
```

**查询评论树：**
```sql
-- 查询顶级评论
SELECT * FROM comments 
WHERE article_id = ? AND parent_id IS NULL
ORDER BY created_at DESC;

-- 查询回复
SELECT * FROM comments 
WHERE parent_id = ?
ORDER BY created_at ASC;
```

### 4. 分类功能

**查询分类下的文章：**
```sql
SELECT * FROM articles 
WHERE category_id = ?
ORDER BY created_at DESC;
```

**更新分类文章数：**
```sql
UPDATE categories SET article_count = (
  SELECT COUNT(*) FROM articles WHERE category_id = ?
) WHERE id = ?;
```

---

## 数据统计查询示例

### 获取文章统计信息
```sql
SELECT 
  COUNT(*) as total_articles,
  SUM(like_count) as total_likes,
  SUM(comment_count) as total_comments,
  SUM(favorite_count) as total_favorites
FROM articles;
```

### 获取分类统计
```sql
SELECT c.*, COUNT(a.id) as article_count
FROM categories c
LEFT JOIN articles a ON c.id = a.category_id
GROUP BY c.id
ORDER BY c.sort_order;
```

### 获取最新评论
```sql
SELECT c.*, a.title as article_title
FROM comments c
LEFT JOIN articles a ON c.article_id = a.id
ORDER BY c.created_at DESC
LIMIT 10;
```

---

## 设计决策：冗余字段 vs 实时查询

### 问题：点赞数、评论数、收藏数如何存储？

#### 方案一：实时查询（不存储冗余字段）

**实现方式：**
```sql
-- 查询文章列表时
SELECT 
  a.*,
  (SELECT COUNT(*) FROM likes WHERE article_id = a.id) as like_count,
  (SELECT COUNT(*) FROM comments WHERE article_id = a.id) as comment_count,
  (SELECT COUNT(*) FROM favorites WHERE article_id = a.id) as favorite_count
FROM articles a;
```

**优点：**
- ✅ 数据一致性：永远准确，不会出现数据不一致
- ✅ 代码简单：不需要维护冗余字段
- ✅ 存储空间：节省存储空间

**缺点：**
- ❌ 性能差：每次查询都要执行 3 次 COUNT 查询
- ❌ 扩展性差：文章数量多时查询会变慢
- ❌ 列表查询慢：文章列表页面性能差

---

#### 方案二：冗余字段（推荐）⭐

**实现方式：**
```sql
-- 文章表存储计数
articles: like_count, comment_count, favorite_count

-- 点赞时同时更新两张表
INSERT INTO likes (article_id, ip_address) VALUES (?, ?);
UPDATE articles SET like_count = like_count + 1 WHERE id = ?;
```

**优点：**
- ✅ 性能好：查询文章列表时直接读取，无需 JOIN 或 COUNT
- ✅ 用户体验好：页面加载快
- ✅ 扩展性好：文章数量增长时性能稳定

**缺点：**
- ❌ 需要维护一致性：更新操作需要同时更新两张表
- ❌ 可能出现不一致：如果更新失败，需要修复机制

---

### 推荐方案：冗余字段 + 修复机制

**为什么推荐冗余字段？**

1. **性能优先**：个人博客虽然数据量不大，但文章列表是高频查询
   - 实时查询：每次加载列表需要 N 次 COUNT（N = 文章数量）
   - 冗余字段：一次查询即可，性能提升明显

2. **用户体验**：页面加载速度直接影响用户体验

3. **可接受的风险**：数据不一致可以通过定时修复任务解决

**实现建议：**

```sql
-- 1. 使用数据库事务保证一致性
BEGIN;
INSERT INTO likes (article_id, ip_address) VALUES (?, ?);
UPDATE articles SET like_count = like_count + 1 WHERE id = ?;
COMMIT;

-- 2. 定时修复任务（每天凌晨执行）
UPDATE articles SET 
  like_count = (SELECT COUNT(*) FROM likes WHERE article_id = articles.id),
  comment_count = (SELECT COUNT(*) FROM comments WHERE article_id = articles.id),
  favorite_count = (SELECT COUNT(*) FROM favorites WHERE article_id = articles.id);
```

**最佳实践：**
- ✅ 使用事务保证原子性
- ✅ 添加定时修复任务（每天/每周）
- ✅ 添加监控，检测数据不一致
- ✅ 提供手动修复接口（紧急情况）

---

## 注意事项

1. **IP识别**：使用 IP 地址识别用户，注意隐私保护
2. **防刷机制**：对点赞、评论等操作进行频率限制
3. **数据备份**：定期备份数据库，防止数据丢失
4. **冗余字段维护**：使用事务保证一致性，定时修复任务保证准确性

