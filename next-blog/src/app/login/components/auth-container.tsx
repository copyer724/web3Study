"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LogIn, UserPlus } from "lucide-react";

import LoginForm from "./login-form";
import RegisterForm from "./register-form";
import AuthHeader from "./auth-header";

type FormType = "login" | "register";

export default function AuthContainer() {
  const [formType, setFormType] = useState<FormType>("login");
  return (
    <div className="relative w-full max-w-md min-h-[550px]">
      {/* 登录卡片 */}
      <Card
        className={`w-full shadow-xl transition-all duration-500 ease-in-out ${
          formType === "login"
            ? "opacity-100 translate-x-0 z-10 relative"
            : "opacity-0 translate-x-full absolute inset-0 z-0 pointer-events-none"
        }`}
      >
        <AuthHeader
          icon={LogIn}
          title="欢迎回来"
          description="登录您的账户以继续"
        />
        <CardContent>
          <LoginForm onChangeMode={() => setFormType("register")} />
        </CardContent>
      </Card>

      {/* 注册卡片 */}
      <Card
        className={`w-full shadow-xl transition-all duration-500 ease-in-out ${
          formType === "register"
            ? "opacity-100 translate-x-0 z-10 relative"
            : "opacity-0 translate-x-full absolute inset-0 z-0 pointer-events-none"
        }`}
      >
        <AuthHeader
          icon={UserPlus}
          title="创建账户"
          description="注册新账户以开始使用"
        />
        <CardContent>
          <RegisterForm onChangeMode={() => setFormType("login")} />
        </CardContent>
      </Card>
    </div>
  );
}
