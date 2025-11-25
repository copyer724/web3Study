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
import { Button } from "@/components/ui/button";

const RegisterSchema = z.object({
  username: z.string().min(1, { message: "请输入用户名" }),
  password: z.string().min(6, { message: "请输入密码" }),
  confirmPassword: z.string().min(6, { message: "请输入确认密码" }),
});

type RegisterFormValues = z.infer<typeof RegisterSchema>;

interface RegisterFormProps {
  onChangeMode?: (mode: string) => void;
}

export default function RegisterForm(props: RegisterFormProps) {
  const { onChangeMode = () => {} } = props;
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    console.log("提交的数据:", values);
    await fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(values),
    });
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
              <FormLabel>密码</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                  placeholder="请输入密码"
                  autoComplete="off"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>确认密码</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                  placeholder="请输入密码"
                  autoComplete="off"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" size="lg">
          注册
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          已有账户？
          <Button variant="link" onClick={() => onChangeMode("login")}>
            立即登录
          </Button>
        </div>
      </form>
    </Form>
  );
}
