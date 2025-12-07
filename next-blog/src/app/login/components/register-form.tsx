import { useEffect, useActionState, useCallback, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { registerSchema, type RegisterFormType} from '@/apis/zodSchema'
import { registerAction, type ResponseCommonAction } from '@/apis/actions/auth'

interface RegisterFormProps {
  onChangeMode?: (mode: string) => void;
}

const initActionState: ResponseCommonAction = {
  success: false,
  message: null,
}

export default function RegisterForm(props: RegisterFormProps) {
  const { onChangeMode = () => {} } = props;
  const form = useForm<RegisterFormType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      nickname: "",
    },
  });

  const [state, formAction] = useActionState(registerAction, initActionState)
  const [isPending, startTransition] = useTransition()

  const toggleLogin = useCallback(() => {
    form.reset();
    onChangeMode("login");
  }, [form, onChangeMode])

  async function onSubmit(values: RegisterFormType) {
    startTransition(() => {
      formAction(values);
    })
  }

  useEffect(() => {
    if(state.success) {
      toast.success('注册成功')
      setTimeout(() => {
        toggleLogin()
      }, 1000)
    }
  }, [state, toggleLogin]);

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
          name="nickname"
          render={({ field }) => (
            <FormItem>
              <FormLabel>昵称</FormLabel>
              <FormControl>
                <Input {...field} type="text" placeholder="请输入昵称(可选)" />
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
                  autoComplete="new-password"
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
                  autoComplete="new-password"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isPending}
        >
          {isPending && <Spinner className="size-4" />}
          注册
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          {/* <button> 元素如果没有明确指定 type 属性，默认是 type="submit"。 */}
          已有账户？
          <Button type="button" variant="link" onClick={toggleLogin}>
            立即登录
          </Button>
        </div>
      </form>
    </Form>
  );
}
