| SQL 关键字/子句                   | 链式函数                                         | 说明                                     |    |
| ---------------------------- | -------------------------------------------- | -------------------------------------- | -- |
| `FROM 表`                     | `.from('表名')`                                | 指定要操作的表                                |    |
| `SELECT 列`                   | `.select('列1,列2')`                           | 控制返回哪些列；省略则 `*`                        |    |
| `INSERT INTO ... VALUES ...` | `.insert(对象或数组)`                             | 单行或多行插入                                |    |
| `UPDATE ... SET ...`         | `.update({列:值})`                             | 批量更新                                   |    |
| `DELETE FROM ...`            | `.delete()`                                  | 删除（必须配合 .eq 等过滤器）                      |    |
| `WHERE 列 = 值`                | `.eq('列', 值)`                                | 等于；还有 `.gt` `.lt` `.gte` `.lte` `.neq` |    |
| `WHERE 列 IN (...)`           | `.in('列', [数组])`                             | 包含                                     |    |
| `WHERE 列 LIKE '%xx%'`        | `.like('列', '%xx%')`                         | 模糊匹配                                   |    |
| `WHERE 列 ILIKE '%xx%'`       | `.ilike('列', '%xx%')`                        | 忽略大小写模糊                                |    |
| \`ORDER BY 列 \[ASC           | DESC]\`                                      | `.order('列', { ascending: false })`    | 排序 |
| `LIMIT 数量`                   | `.limit(n)`                                  | 取前 n 条                                 |    |
| `OFFSET 数量`                  | `.range(start, end)`                         | 分页（含头含尾）                               |    |
| `RETURNING 列`                | `.select('列')` 放在 `.insert()` `.update()` 后面 | 写操作后立刻返回数据                             |    |
| 取一行                          | `.single()`                                  | 结果 0 或 >1 都会抛错                         |    |
| 取可能 0 或 1 行                  | `.maybeSingle()`                             | 0 行返回 null，不抛错                         |    |
| 事务                           | `.rpc('函数名', 参数)`                            | 把复杂 SQL 包进 Postgres 函数再调               |    |


# key

前端钥匙 = anon（anonymous）密钥，嵌在前端 JS 里，任何人都能看见。
Supabase 并没有关闭前端操作，而是默认给所有表打开了 RLS（行级安全），没写策略 = 任何前端请求直接被数据库拒绝，看起来就像“被关闭”。

> new row violates row-level security policy for table "xxx" 报错

| 方案            | 是否指定用户 | 说明                                              |
| ------------- | ------ | ----------------------------------------------- |
| **A. 写开放策略**  | 不需要    | `FOR INSERT WITH CHECK (true)` 任何人都能插           |
| **B. 写用户级策略** | 需要     | `WITH CHECK (auth.uid() = user_id)` 必须带当前登录 UID |


```sql

-- 整张表 CRUD 全放行
CREATE POLICY "全开放" ON users
FOR ALL
USING (true)
WITH CHECK (true);
```

开放

```sql

-- 单张表
CREATE POLICY "全开放" ON users
FOR ALL
USING (true)
WITH CHECK (true);

-- 一键开放（所有表）
DO $$
DECLARE
  t text;
BEGIN
  FOR t IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'          -- 只处理 public 模式
      AND table_name NOT LIKE 'pg_%'       -- 排除系统表
  LOOP
    EXECUTE format(
      'CREATE POLICY IF NOT EXISTS "全开放_%s" ON public.%I FOR ALL USING (true) WITH CHECK (true);',
      t, t
    );
  END LOOP;
END $$;

-- 表名列表（指定特定的几张表）
DO $$
DECLARE
  tables text[] := array['users', 'posts', 'comments'];
  t      text;
BEGIN
  FOREACH t IN ARRAY tables
  LOOP
    EXECUTE format(
      'CREATE POLICY IF NOT EXISTS "全开放_%s" ON public.%I FOR ALL USING (true) WITH CHECK (true);',
      t, t
    );
  END LOOP;
END $$;

```

删除

```sql
-- 删掉你之前建的“全开放”策略(单张表)
DROP POLICY IF EXISTS "全开放_users" ON public.users;

-- 所有
DO $$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT pol.polname, n.nspname, c.relname
    FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND pol.polname LIKE '全开放%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', p.polname, p.nspname, p.relname);
  END LOOP;
END $$;

```

执行位置：打开 https://app.supabase.com → SQL Editor
