import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../types/useAuth";
import PasswordInput from "./PasswordInput";
import { authService } from "../../services/authService";

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(email.trim() && password);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }

    const account = authService.login(email.trim(), password);

    if (!account) {
      setError("Email hoặc mật khẩu không chính xác.");
      return;
    }

    login(account, remember);
  };


  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <input
        type="email"
        className="auth-input"
        placeholder="Email (*)"
        aria-label="Email"
        autoComplete="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError("");
        }}
      />

      <PasswordInput
        id="login-password"
        placeholder="Mật khẩu (*)"
        value={password}
        onChange={(value) => {
          setPassword(value);
          setError("");
        }}
      />

      <div className="auth-options">
        <label className="auth-remember">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Ghi nhớ đăng nhập
        </label>

        <Link to="/forgot-password" className="auth-forgot">
          Quên mật khẩu?
        </Link>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="auth-submit"
        data-sound-hover="true"
        data-sound-click="true"
        disabled={!canSubmit}
      >
        <i className="bi bi-box-arrow-in-right"></i>
        Đăng nhập
      </button>

      <div className="auth-divider">
        <span>Đăng nhập với</span>
      </div>

      <div className="auth-google">
        <button type="button" className="google-button" disabled>
          <svg className="google-button-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.78-.07-1.53-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.27-2.09 3.57-5.16 3.57-8.85Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.87-3c-1.08.72-2.45 1.15-4.08 1.15-3.13 0-5.79-2.11-6.74-4.96H1.26v3.09A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.26 14.27a7.2 7.2 0 0 1 0-4.54V6.64H1.26a12 12 0 0 0 0 10.72l4-3.09Z" />
            <path fill="#EA4335" d="M12 4.77c1.77 0 3.36.61 4.61 1.82l3.45-3.45A11.56 11.56 0 0 0 12 0 12 12 0 0 0 1.26 6.64l4 3.09C6.21 6.88 8.87 4.77 12 4.77Z" />
          </svg>
          Đăng nhập bằng Google
        </button>
      </div>

    </form>
  );
}
