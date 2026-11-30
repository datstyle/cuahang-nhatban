import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../types/useAuth";
import AuthLayout from "../../components/account/AuthLayout";
import RegisterForm from "../../components/account/RegisterForm";

export default function RegisterPage() {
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
    return <Navigate to={returnPath ?? "/"} replace />;
  }

  return (
    <AuthLayout mode="register">
      <RegisterForm />
    </AuthLayout>
  );
}
