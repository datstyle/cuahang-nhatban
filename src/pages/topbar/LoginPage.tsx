import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../types/useAuth";
import AuthLayout from "../../components/account/AuthLayout";
import LoginForm from "../../components/account/LoginForm";

export default function LoginPage() {
  const { user } = useAuth();
  const location = useLocation();
  const requestedPath = (location.state as { from?: unknown } | null)?.from;
  const returnPath =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//")
      ? requestedPath
      : null;

  if (user) {
    return <Navigate to={returnPath ?? (user.role === "admin" ? "/admin" : "/")} replace />;
  }

  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  );
}
