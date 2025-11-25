import AuthContainer from "./components/auth-container";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 px-4 py-12">
      {/* 客户端组件 */}
      <AuthContainer />
    </div>
  );
}
