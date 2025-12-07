import AuthContainer from "./components/auth-container";

export default function LoginPage() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 px-4 py-12 box-border">
      {/* 客户端组件 */}
      <AuthContainer />
    </div>
  );
}
