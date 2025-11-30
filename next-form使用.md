# next-form 使用

步骤：

1. 使用`zod`定义表单验证模式。
2. 使用`react-hook-form`的 useForm 钩子，并将 zod 的解析器作为验证器。
3. 使用`@shadcn/ui`的表单组件（如 Form, FormField, FormItem, FormLabel, FormControl, FormMessage）来构建表单。
4. 提交表单时的处理。

> 注意：@shadcn/ui 的表单组件是对 react-hook-form 的封装，以便于与 Tailwind CSS 样式和自定义组件集成。

安装

```bash
# 安装必要依赖

npm install react-hook-form @hookform/resolvers zod

npx shadcn-ui@latest add form input label button
```

表单基本使用

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// 1. 定义 Zod 验证模式
const formSchema = z.object({
  username: z.string().min(2, {
    message: "用户名至少需要2个字符",
  }),
  email: z.string().email({
    message: "请输入有效的邮箱地址",
  }),
  age: z.coerce.number().min(18, {
    message: "年龄必须大于18岁",
  }),
});

const FormSchema = z.infer<typeof formSchema>;

export function ProfileForm() {
  // 2. 定义表单
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      age: 18,
    },
  });

  // 3. 提交处理函数
  function onSubmit(values: FormSchema) {
    console.log(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>用户名</FormLabel>
              <FormControl>
                <Input placeholder="请输入用户名" {...field} />
              </FormControl>
              <FormDescription>这是您的公开显示名称</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>邮箱</FormLabel>
              <FormControl>
                <Input placeholder="请输入邮箱" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit">提交</Button>
      </form>
    </Form>
  );
}
```

- Form： 提供表单上下文，使所有子组件能够访问 React Hook Form 的方法和状态，接收 form 对象
- FormField：连接特定字段到 React Hook Form 的注册系统（通常使用 FormField 组件，它是对 Controller 的封装）

  - props:
    - control: 表单控制实例
    - name: 字段名称，对应 Zod schema 的键名
    - render: 渲染函数，接收字段属性和方法

- FormItem： 包装单个表单字段的所有相关元素，提供正确的间距和布局
- FormLabel： 字段标签，自动与输入控件关联，支持点击标签聚焦输入框
- FormControl： 包装输入控件，管理表单状态，自动处理值变更、焦点等事件
- FormDescription： 提供字段的辅助说明文本
- FormMessage： 自动显示字段验证错误信息，只在有错误时显示

render 函数

- `field：{ onChange, onBlur, value, name, ref }`
- `fieldState：{ error, invalid, isDirty, isTouched }`

```tsx
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const advancedSchema = z.object({
  name: z.string().min(2),
  bio: z.string().max(160).min(4),
  dob: z.date({
    required_error: "请选择出生日期",
  }),
  type: z.enum(["personal", "business"], {
    required_error: "请选择账户类型",
  }),
  notifications: z.boolean().default(false),
});

export function AdvancedForm() {
  const form = useForm<z.infer<typeof advancedSchema>>({
    resolver: zodResolver(advancedSchema),
  });

  function onSubmit(data: z.infer<typeof advancedSchema>) {
    console.log(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* 文本输入 */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>姓名</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 文本域 */}
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>个人简介</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="介绍一下你自己..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 日期选择器 */}
        <FormField
          control={form.control}
          name="dob"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>出生日期</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>选择日期</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 选择器 */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>账户类型</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="选择账户类型" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="personal">个人</SelectItem>
                  <SelectItem value="business">企业</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit">提交</Button>
      </form>
    </Form>
  );
}
```

```tsx
<Controller
  name="example"
  control={control}
  render={({
    field,      // { value, onChange, onBlur, name, ref }
    fieldState, // { invalid, isTouched, isDirty, error }
    formState,  // { isSubmitting, isValid, errors, etc. }
  }) => (
    {/* 自定义 */}
    <div>
      <Input {...field} />
      {fieldState.error && (
        <p className="text-red-500">{fieldState.error.message}</p>
      )}
      {formState.isSubmitting && <p>提交中...</p>}
    </div>
  )}
/>

<form>
  <Controller
    name="country"
    control={control}
    render={({ field }) => (
      <Select
        {...field}
        options={[
          { value: 'cn', label: '中国' },
          { value: 'us', label: '美国' },
        ]}
        onChange={(selected) => field.onChange(selected?.value)}
        value={field.value ?
          { value: field.value, label: field.value === 'cn' ? '中国' : '美国' }
          : null
        }
      />
    )}
  />
</form>
```

## zod

四大基类型

| 场景   | 写法          | 例子                                 |
| ------ | ------------- | ------------------------------------ |
| 字符串 | `z.string()`  | `z.string().min(1).max(20)`          |
| 数字   | `z.number()`  | `z.number().int().positive()`        |
| 布尔   | `z.boolean()` | `z.boolean()`                        |
| 日期   | `z.date()`    | `z.date().min(new Date('2020-1-1'))` |

最常用的 6 个校验链

| 方法                             | 含义                | 示例                                      |
| -------------------------------- | ------------------- | ----------------------------------------- |
| `.min(n / length, 可选错误文案)` | 最小长度 / 数值下限 | `z.string().min(1, '必填')`               |
| `.max(n / length, 可选错误文案)` | 最大长度 / 数值上限 | `z.number().max(100)`                     |
| `.email()`                       | 合法邮箱            | `z.string().email('格式不对')`            |
| `.url()`                         | 合法 URL            | `z.string().url()`                        |
| `.regex(/.../)`                  | 正则                | `z.string().regex(/^\d{6}$/, '6 位数字')` |
| `.optional()`                    | 可选字段            | `z.string().optional()`                   |

对象：表单/接口 90% 都是它

```tsx
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  remember: z.boolean().optional(),
});
```
