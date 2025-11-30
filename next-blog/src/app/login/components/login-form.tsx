import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from 'next/navigation'
import { useForm } from "react-hook-form";
import { toast } from "sonner";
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
import { authApi } from "@/lib/api/apis";
import { Spinner } from "@/components/ui/spinner";
import { setToken } from "@/lib/auth/token";

import { loginSchema, type LoginFormType} from '@/lib/utils/zodSchema'
import { useUserStore } from "@/stores/user";

interface LoginFormProps {
  onChangeMode?: (mode: string) => void;
}

export default function LoginForm(props: LoginFormProps) {
  const { onChangeMode = () => {} } = props;
  const router = useRouter();
  const { setUserInfo } = useUserStore();
  const [loading, setLoading] = useState(false)
  const form = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormType) {
    try {
      setLoading(true)
      const res = await authApi.login(values);
      if (res.data?.token) {
        setToken(res.data.token);
      } else {
        throw new Error("登录失败");
      }
      const userInfo = await authApi.getUserInfo();
      if (userInfo.data) {
        setUserInfo(userInfo.data);
        router.push("/");
      }
      setLoading(false)
      toast.success("登录成功");
    } catch {
      toast.error("登录失败");
      setLoading(false)
    }
  }

  useEffect(() => {
    form.reset();
  }, [form]);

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
                <Input {...field} type="text" placeholder="请输入用户名" autoComplete="username" />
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

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading && <Spinner className="size-4" />}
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
