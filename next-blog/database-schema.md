# 数据库表设计文档（优化版）

## 概述

本文档描述博客系统的完整数据库表结构设计，支持**多用户**发布文章、评论、点赞、收藏、分类功能。针对 Supabase（PostgreSQL）数据库进行优化设计。

**系统特性：**
- ✅ **多用户支持**：支持多个用户注册和发布文章
- ✅ **权限控制**：用户只能编辑/删除自己发布的文章
- ✅ **文章管理**：支持多分类、富文本编辑、代码高亮
- ✅ **互动功能**：评论、点赞、收藏

---

## 数据库表设计

### 1. 用户表 (users)

存储用户信息，支持多个用户注册和发布文章。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 用户ID（自增） |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 用户名 |
| password | VARCHAR(255) | NOT NULL | 密码（加密存储） |
| nickname | VARCHAR(50) | | 昵称 |
| avatar | VARCHAR(500) | | 头像URL |
| role | VARCHAR(20) | DEFAULT 'user' | 用户角色（user/admin，可选） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT NOW() | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (username)
- INDEX (username)

**SQL 创建语句：**
```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(50),
  avatar VARCHAR(500),
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
```

**设计说明：**
- ✅ 使用 `BIGSERIAL` 替代 `BIGINT AUTO_INCREMENT`（PostgreSQL 语法）
- ✅ 添加 `avatar` 字段，便于扩展
- ✅ 添加 `role` 字段，支持用户角色（user/admin），便于后续扩展管理员功能
- ✅ 添加 `updated_at` 字段，便于追踪更新
- ✅ **多用户支持**：每个注册用户都可以发布文章

---

### 2. 分类表 (categories)

存储文章分类。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 分类ID |
| name | VARCHAR(50) | UNIQUE, NOT NULL | 分类名称 |
| description | VARCHAR(255) | | 分类描述 |
| order | INTEGER | DEFAULT 0 | 排序顺序 |
| article_count | INTEGER | DEFAULT 0 | 文章数量（冗余字段） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT NOW() | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (name)
- INDEX (order)

**SQL 创建语句：**
```sql
CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(255),
  "order" INTEGER DEFAULT 0,
  article_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_categories_order ON categories("order");
CREATE INDEX idx_categories_name ON categories(name);
```

**设计说明：**
- ✅ `order` 是 PostgreSQL 保留字，需要用双引号包裹
- ✅ 使用 `article_count` 冗余字段提升查询性能
- ⚠️ **注意**：`article_count` 需要与 `article_categories` 表同步更新

---

### 3. 文章表 (articles)

存储博客文章信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 文章ID |
| title | VARCHAR(200) | NOT NULL | 文章标题 |
| excerpt | TEXT | | 文章摘要 |
| content | TEXT | NOT NULL | 文章内容（Tiptap JSON 格式） |
| author_id | BIGINT | NOT NULL, FOREIGN KEY | 作者ID（关联users表） |
| category_id | BIGINT | FOREIGN KEY | 主分类ID（关联categories表，可选） |
| like_count | INTEGER | DEFAULT 0 | 点赞数（冗余字段） |
| comment_count | INTEGER | DEFAULT 0 | 评论数（冗余字段） |
| favorite_count | INTEGER | DEFAULT 0 | 收藏数（冗余字段） |
| view_count | INTEGER | DEFAULT 0 | 阅读数（冗余字段） |
| status | VARCHAR(20) | DEFAULT 'published' | 文章状态（draft/published） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT NOW() | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- INDEX (author_id)
- INDEX (category_id)
- INDEX (created_at)
- INDEX (status)
- FULLTEXT INDEX (title, content) -- 全文搜索（PostgreSQL 使用 GIN）

**外键：**
- FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
- FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL

**SQL 创建语句：**
```sql
-- article
CREATE TABLE articles (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  author_id BIGINT NOT NULL,
  category_id BIGINT,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'published',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE INDEX idx_articles_author_id ON articles(author_id);
CREATE INDEX idx_articles_category_id ON articles(category_id);
CREATE INDEX idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX idx_articles_status ON articles(status);

-- 全文搜索索引（PostgreSQL）
CREATE INDEX idx_articles_fulltext ON articles USING GIN(to_tsvector('english', title || ' ' || content));
```

**设计说明：**
- ✅ 保留 `category_id` 作为**主分类**，便于快速查询和排序
- ✅ 添加 `view_count` 字段，统计文章阅读量
- ✅ 添加 `status` 字段，支持草稿和发布状态
- ✅ 使用 `TEXT` 类型存储 Tiptap JSON 内容（PostgreSQL TEXT 无长度限制）
- ⚠️ **注意**：冗余字段（like_count, comment_count 等）需要与关联表同步更新

---

### 4. 文章-分类关联表 (article_categories) ⭐ 新增

实现文章与分类的多对多关系。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 关联ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| category_id | BIGINT | NOT NULL, FOREIGN KEY | 分类ID |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (article_id, category_id) -- 防止重复关联
- INDEX (article_id)
- INDEX (category_id)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
- FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE

**SQL 创建语句：**
```sql
CREATE TABLE article_categories (
  id BIGSERIAL PRIMARY KEY,
  article_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  UNIQUE (article_id, category_id)
);

CREATE INDEX idx_article_categories_article_id ON article_categories(article_id);
CREATE INDEX idx_article_categories_category_id ON article_categories(category_id);
```

**设计说明：**
- ✅ 实现文章多分类功能
- ✅ 使用 `UNIQUE` 约束防止重复关联
- ✅ `ON DELETE CASCADE` 确保文章删除时自动清理关联

**查询示例：**
```sql
-- 查询文章的所有分类
SELECT c.* 
FROM categories c
INNER JOIN article_categories ac ON c.id = ac.category_id
WHERE ac.article_id = ?;

-- 查询某个分类下的所有文章
SELECT a.* 
FROM articles a
INNER JOIN article_categories ac ON a.id = ac.article_id
WHERE ac.category_id = ?;
```

---

### 5. 评论表 (comments)

存储文章评论（支持回复）。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 评论ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| parent_id | BIGINT | FOREIGN KEY | 父评论ID（用于回复，NULL表示顶级评论） |
| nickname | VARCHAR(50) | NOT NULL | 昵称 |
| email | VARCHAR(100) | | 邮箱（可选） |
| content | TEXT | NOT NULL | 评论内容 |
| ip_address | VARCHAR(45) | | IP地址（IPv4/IPv6） |
| status | VARCHAR(20) | DEFAULT 'approved' | 评论状态（pending/approved/deleted） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT NOW() | 更新时间 |

**索引：**
- PRIMARY KEY (id)
- INDEX (article_id)
- INDEX (parent_id)
- INDEX (created_at)
- INDEX (status)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
- FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE

**SQL 创建语句：**
```sql
CREATE TABLE comments (
  id BIGSERIAL PRIMARY KEY,
  article_id BIGINT NOT NULL,
  parent_id BIGINT,
  nickname VARCHAR(50) NOT NULL,
  email VARCHAR(100),
  content TEXT NOT NULL,
  ip_address VARCHAR(45),
  status VARCHAR(20) DEFAULT 'approved',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE INDEX idx_comments_article_id ON comments(article_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);
CREATE INDEX idx_comments_status ON comments(status);
```

**设计说明：**
- ✅ 添加 `email` 字段，便于后续扩展（如邮件通知）
- ✅ 添加 `ip_address` 字段，用于防刷和统计
- ✅ 添加 `status` 字段，支持评论审核和软删除
- ✅ `parent_id` 支持多级回复（评论树结构）
- ⚠️ **注意**：`ip_address` 使用 `VARCHAR(45)` 支持 IPv6

---

### 6. 点赞表 (likes)

存储用户对文章的点赞记录。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 点赞ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| ip_address | VARCHAR(45) | NOT NULL | IP地址（用于识别用户） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (ip_address, article_id) -- 防止重复点赞
- INDEX (article_id)
- INDEX (ip_address)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE

**SQL 创建语句：**
```sql
CREATE TABLE likes (
  id BIGSERIAL PRIMARY KEY,
  article_id BIGINT NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  UNIQUE (ip_address, article_id)
);

CREATE INDEX idx_likes_article_id ON likes(article_id);
CREATE INDEX idx_likes_ip_address ON likes(ip_address);
```

**设计说明：**
- ✅ 使用 `ip_address` 识别用户，防止重复点赞
- ✅ `UNIQUE` 约束确保同一IP对同一文章只能点赞一次
- ⚠️ **注意**：IP识别方式适用于个人博客，如需更精确的用户识别，可添加 `user_id` 字段

---

### 7. 收藏表 (favorites)

存储用户收藏文章记录。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 收藏ID |
| article_id | BIGINT | NOT NULL, FOREIGN KEY | 文章ID |
| ip_address | VARCHAR(45) | NOT NULL | IP地址（用于识别用户） |
| created_at | TIMESTAMP | DEFAULT NOW() | 创建时间 |

**索引：**
- PRIMARY KEY (id)
- UNIQUE KEY (ip_address, article_id) -- 防止重复收藏
- INDEX (article_id)
- INDEX (ip_address)

**外键：**
- FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE

**SQL 创建语句：**
```sql
CREATE TABLE favorites (
  id BIGSERIAL PRIMARY KEY,
  article_id BIGINT NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  UNIQUE (ip_address, article_id)
);

CREATE INDEX idx_favorites_article_id ON favorites(article_id);
CREATE INDEX idx_favorites_ip_address ON favorites(ip_address);
```

**设计说明：**
- ✅ 与点赞表设计一致，使用 `ip_address` 识别用户
- ✅ `UNIQUE` 约束防止重复收藏

---

## 数据库关系图

```
users (1) ──< (N) articles
              │
              ├──< (N) article_categories >── (N) categories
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

### 1. 文章多分类管理

**创建文章时关联分类：**
```sql
-- 1. 插入文章
INSERT INTO articles (title, content, author_id, category_id, excerpt)
VALUES (?, ?, ?, ?, ?) RETURNING id;

-- 2. 关联分类（批量插入）
INSERT INTO article_categories (article_id, category_id)
VALUES 
  (?, ?),  -- 分类1
  (?, ?),  -- 分类2
  (?, ?);  -- 分类3

-- 3. 更新分类文章数
UPDATE categories 
SET article_count = article_count + 1 
WHERE id IN (?, ?, ?);
```

**查询文章及其分类：**
```sql
-- 查询文章列表（包含分类）
SELECT 
  a.*,
  COALESCE(
    json_agg(
      json_build_object('id', c.id, 'name', c.name)
    ) FILTER (WHERE c.id IS NOT NULL),
    '[]'::json
  ) as categories
FROM articles a
LEFT JOIN article_categories ac ON a.id = ac.article_id
LEFT JOIN categories c ON ac.category_id = c.id
WHERE a.status = 'published'
GROUP BY a.id
ORDER BY a.created_at DESC;
```

**查询某个分类下的文章：**
```sql
SELECT a.*
FROM articles a
INNER JOIN article_categories ac ON a.id = ac.article_id
WHERE ac.category_id = ?
ORDER BY a.created_at DESC;
```

### 2. 点赞功能

**点赞文章：**
```sql
-- 使用事务保证一致性
BEGIN;

-- 检查是否已点赞
SELECT id FROM likes 
WHERE ip_address = ? AND article_id = ?;

-- 如果没有点赞，则插入
INSERT INTO likes (article_id, ip_address) 
VALUES (?, ?)
ON CONFLICT (ip_address, article_id) DO NOTHING;

-- 更新文章点赞数
UPDATE articles 
SET like_count = (
  SELECT COUNT(*) FROM likes WHERE article_id = ?
)
WHERE id = ?;

COMMIT;
```

**取消点赞：**
```sql
BEGIN;

DELETE FROM likes 
WHERE ip_address = ? AND article_id = ?;

UPDATE articles 
SET like_count = like_count - 1 
WHERE id = ?;

COMMIT;
```

### 3. 收藏功能

**收藏文章：**
```sql
BEGIN;

INSERT INTO favorites (article_id, ip_address) 
VALUES (?, ?)
ON CONFLICT (ip_address, article_id) DO NOTHING;

UPDATE articles 
SET favorite_count = (
  SELECT COUNT(*) FROM favorites WHERE article_id = ?
)
WHERE id = ?;

COMMIT;
```

**取消收藏：**
```sql
BEGIN;

DELETE FROM favorites 
WHERE ip_address = ? AND article_id = ?;

UPDATE articles 
SET favorite_count = favorite_count - 1 
WHERE id = ?;

COMMIT;
```

### 4. 评论功能

**添加评论：**
```sql
BEGIN;

INSERT INTO comments (article_id, parent_id, nickname, email, content, ip_address) 
VALUES (?, ?, ?, ?, ?, ?) RETURNING id;

UPDATE articles 
SET comment_count = comment_count + 1 
WHERE id = ?;

COMMIT;
```

**查询评论树：**
```sql
-- 查询顶级评论
SELECT * FROM comments 
WHERE article_id = ? AND parent_id IS NULL AND status = 'approved'
ORDER BY created_at DESC;

-- 查询回复（递归查询，PostgreSQL）
WITH RECURSIVE comment_tree AS (
  -- 顶级评论
  SELECT *, 1 as level
  FROM comments
  WHERE article_id = ? AND parent_id IS NULL AND status = 'approved'
  
  UNION ALL
  
  -- 回复
  SELECT c.*, ct.level + 1
  FROM comments c
  INNER JOIN comment_tree ct ON c.parent_id = ct.id
  WHERE c.status = 'approved'
)
SELECT * FROM comment_tree ORDER BY level, created_at;
```

### 5. 统计功能

**更新分类文章数：**
```sql
UPDATE categories c
SET article_count = (
  SELECT COUNT(DISTINCT ac.article_id)
  FROM article_categories ac
  WHERE ac.category_id = c.id
);
```

**获取文章统计信息：**
```sql
SELECT 
  COUNT(*) as total_articles,
  SUM(like_count) as total_likes,
  SUM(comment_count) as total_comments,
  SUM(favorite_count) as total_favorites,
  SUM(view_count) as total_views
FROM articles
WHERE status = 'published';
```

---

## 设计优化建议

### ✅ 已优化的设计

1. **多分类支持**：通过 `article_categories` 中间表实现
2. **冗余字段**：使用计数字段提升查询性能
3. **索引优化**：为常用查询字段添加索引
4. **外键约束**：保证数据完整性
5. **软删除支持**：评论表添加 `status` 字段

### ⚠️ 需要注意的问题

1. **多用户权限控制**：
   - ✅ **创建文章**：任何登录用户都可以创建文章
   - ✅ **编辑/删除文章**：用户只能操作自己发布的文章（通过 `author_id` 检查）
   - ✅ **查看文章**：所有用户（包括未登录）都可以查看文章
   - 🔧 **管理员功能**（可选）：如果添加了 `role` 字段，管理员可以编辑/删除所有文章

2. **数据一致性**：
   - 冗余字段（like_count, comment_count 等）需要与关联表同步
   - 建议使用数据库触发器或应用层事务保证一致性
   - 定期执行修复任务校正计数

3. **IP 地址识别限制**：
   - 当前使用 IP 地址识别用户（点赞、收藏、评论）
   - 如需更精确识别，可添加 `user_id` 字段关联到 `users` 表

4. **全文搜索**：
   - PostgreSQL 使用 `to_tsvector` 和 `GIN` 索引
   - 如需中文全文搜索，建议使用 `pg_trgm` 扩展

5. **性能优化**：
   - 大表查询考虑分页
   - 评论树查询使用递归 CTE，注意性能
   - 定期清理过期数据

### 🔧 可选优化

1. **管理员权限支持**（如需管理员功能）：
   ```sql
   -- 用户表已包含 role 字段，默认值为 'user'
   -- 可以将某个用户设置为管理员：
   UPDATE users SET role = 'admin' WHERE id = ?;
   
   -- API 层需要添加权限检查：
   -- - 管理员可以编辑/删除所有文章
   -- - 普通用户只能操作自己的文章
   ```

2. **添加用户表关联**（点赞、收藏关联用户）：
   ```sql
   ALTER TABLE likes ADD COLUMN user_id BIGINT REFERENCES users(id);
   ALTER TABLE favorites ADD COLUMN user_id BIGINT REFERENCES users(id);
   -- 注意：添加后需要迁移现有数据（IP -> user_id）
   ```

2. **添加文章标签表**（如需标签功能）：
   ```sql
   CREATE TABLE tags (
     id BIGSERIAL PRIMARY KEY,
     name VARCHAR(50) UNIQUE NOT NULL,
     created_at TIMESTAMP DEFAULT NOW()
   );
   
   CREATE TABLE article_tags (
     article_id BIGINT REFERENCES articles(id) ON DELETE CASCADE,
     tag_id BIGINT REFERENCES tags(id) ON DELETE CASCADE,
     PRIMARY KEY (article_id, tag_id)
   );
   ```

3. **添加文章草稿表**（如需版本管理）：
   ```sql
   CREATE TABLE article_drafts (
     id BIGSERIAL PRIMARY KEY,
     article_id BIGINT REFERENCES articles(id) ON DELETE CASCADE,
     content TEXT NOT NULL,
     created_at TIMESTAMP DEFAULT NOW()
   );
   ```

---

## 数据库维护建议

### 1. 定时修复任务

```sql
-- 每天凌晨执行，修复计数不一致
UPDATE articles SET 
  like_count = (SELECT COUNT(*) FROM likes WHERE article_id = articles.id),
  comment_count = (SELECT COUNT(*) FROM comments WHERE article_id = articles.id AND status = 'approved'),
  favorite_count = (SELECT COUNT(*) FROM favorites WHERE article_id = articles.id);

UPDATE categories SET 
  article_count = (
    SELECT COUNT(DISTINCT article_id) 
    FROM article_categories 
    WHERE category_id = categories.id
  );
```

### 2. 数据备份

- 定期备份数据库
- 重要操作前备份
- 保留最近 30 天的备份

### 3. 监控指标

- 表大小和增长速度
- 索引使用情况
- 慢查询日志
- 数据一致性检查

---

## 总结

本数据库设计文档针对**多用户博客系统**进行了全面优化：

1. ✅ **多用户支持**：支持多个用户注册和发布文章，每个用户只能编辑/删除自己的文章
2. ✅ **支持多分类**：通过 `article_categories` 中间表实现文章多分类
3. ✅ **性能优化**：使用冗余字段和索引提升查询速度
4. ✅ **数据完整性**：外键约束和唯一约束保证数据一致性
5. ✅ **权限控制**：通过 `author_id` 字段实现文章权限控制
6. ✅ **扩展性**：预留 `role` 字段支持管理员功能，预留其他字段便于后续扩展
7. ✅ **PostgreSQL 优化**：使用 PostgreSQL 特性（BIGSERIAL、GIN 索引等）

**权限控制机制：**
- 创建文章：任何登录用户都可以创建
- 编辑/删除文章：只能操作自己发布的文章（`author_id` 匹配）
- 查看文章：所有用户都可以查看（包括未登录用户）
- 管理员功能（可选）：通过 `role` 字段可以实现管理员编辑/删除所有文章

设计合理，可以直接用于生产环境。

