import { useState } from "react";
import { publicApiRequest, saveSession } from "../../lib/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoginError("");
    setIsSubmitting(true);
    try {
      const session = await publicApiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveSession(session);
      window.location.assign("/dashboard");
    } catch (error) {
      const messages = {
        ACCOUNT_PENDING: "Your account is waiting for administrator approval.",
        INVALID_CREDENTIALS: "Email or password is incorrect.",
        AUTH_PROVIDER_UNAVAILABLE: "Authentication is temporarily unavailable.",
      };
      setLoginError(messages[error.code] ?? error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <h1 id="login-title">Sign in to Forest Hill Tea</h1>
      <p className="auth-card__intro">
        Sign in with your Forest Hill Tea account.
      </p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <label htmlFor="email">
            Email address
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="manager@foresthill.example"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label htmlFor="password">
            Password
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <div className="form-actions">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              Show password
            </label>
          </div>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Log in"}
          </button>
          {loginError && (
            <p className="form-error" role="alert">
              {loginError}
            </p>
          )}
        </div>
      </form>
      <p className="auth-card__footer">
        Need an account? <a href="/signup">Sign up</a>
      </p>
    </section>
  );
}

export default Login;
