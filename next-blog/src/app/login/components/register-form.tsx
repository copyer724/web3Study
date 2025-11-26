import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import useSWRMutation from 'swr/mutation'
import { toast } from "sonner"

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
import { Spinner } from '@/components/ui/spinner'

import { API } from "@/lib/apis";

const RegisterSchema = z.object({
  username: z.string().min(1, { message: "请输入用户名" }),
  password: z.string().min(6, { message: "请输入密码" }),
  confirmPassword: z.string().min(6, { message: "请输入确认密码" }),
  nickname: z.string().optional(),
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
      nickname: "",
    },
  });

  const { trigger, isMutating } = useSWRMutation(API.auth.register, (url, { arg }: {arg: RegisterFormValues}) => {
    return fetch(url, {
      method: 'POST',
      body: JSON.stringify(arg),
    });
  }, {
    onSuccess: () => {
      toast.success('注册成功');
    },
    onError: (error) => {
      toast.error(error?.message || '注册失败');
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    trigger(values);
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
        <Button type="submit" className="w-full" size="lg" disabled={isMutating}>
          {isMutating && <Spinner className="size-4" />}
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
