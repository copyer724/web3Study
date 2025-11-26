import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const loginSchema = z.object({
  username: z.string().min(1, { message: "请输入用户名" }),
  password: z.string().min(1, { message: "请输入密码" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onChangeMode?: (mode: string) => void;
}

export default function LoginForm(props: LoginFormProps) {
  const { onChangeMode = () => {} } = props;
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  function onSubmit(values: LoginFormValues) {
    console.log("提交的数据:", values);
    // 这里可以 fetch('/api/login', { method: 'POST', body: JSON.stringify(values) })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>用户名</FormLabel>
              <FormControl>
                <Input {...field} type="text" placeholder="请输入用户名" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>用户名</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                  placeholder="请输入密码"
                  autoComplete="current-password"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Checkbox id="terms" />
            <Label htmlFor="terms">记住我</Label>
          </div>
          <Button variant="link">忘记密码？</Button>
        </div>

        <Button type="submit" className="w-full" size="lg">
          登录
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          还没有账户？
          <Button variant="link" onClick={() => onChangeMode("register")}>
            立即注册
          </Button>
        </div>
      </form>
    </Form>
  );
}
