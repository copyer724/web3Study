import { useEffect, useActionState, useTransition } from "react";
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
import { Spinner } from "@/components/ui/spinner";

import { loginSchema, type LoginFormType} from '@/apis/zodSchema'
import { useUserStore } from "@/stores/user";
import { loginAction, type LoginActionResult, getUserInfoAction, type UserInfoResult } from "@/apis/actions/auth";

interface LoginFormProps {
  onChangeMode?: (mode: string) => void;
}

const initActionState: LoginActionResult = {
  success: false,
  message: null,
  data: {
    token: null
  }
}

export default function LoginForm(props: LoginFormProps) {
  const { onChangeMode = () => {} } = props;
  const router = useRouter();
  const { setUserInfo } = useUserStore();
  const [isPending, startTransition] = useTransition()
  const form = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const [state, formAction] = useActionState(loginAction, initActionState)

  const updateInfo = async (state: LoginActionResult) => {
    if (state.success && state.data?.token) {
      const res = await getUserInfoAction()
      if(res.success && res?.data) {
        setUserInfo(res.data)
      }
      toast.success("登录成功")
      router.push("/")
    }
  }

  useEffect(() => {
    updateInfo(state)
  }, [state])

  const onSubmitHandler = (values: LoginFormType) => {
    startTransition(() => {
      formAction(values)
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmitHandler)} className="space-y-4">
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
          <Button type="button" variant="link">忘记密码？</Button>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending && <Spinner className="size-4" />}
          登录
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          还没有账户？
          <Button type="button" variant="link" onClick={() => onChangeMode("register")}>
            立即注册
          </Button>
        </div>
      </form>
    </Form>
  );
}
