import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, firebaseConfigured } from "../../lib/firebase";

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
      if (!auth)
        throw new Error("Firebase is not configured for this frontend.");
      await signInWithEmailAndPassword(auth, email, password);
      window.location.assign("/dashboard");
    } catch (error) {
      const messages = {
        "auth/invalid-credential": "Email or password is incorrect.",
        "auth/too-many-requests": "Too many attempts. Try again later.",
        "auth/network-request-failed":
          "Could not reach Firebase. Check your connection.",
      };
      setLoginError(messages[error.code] ?? error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <h1 id="login-title">Manager login</h1>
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
            <a href="/reset-password">Forgot password?</a>
          </div>
          <button type="submit" disabled={isSubmitting || !firebaseConfigured}>
            {isSubmitting ? "Signing in..." : "Log in"}
          </button>
          {!firebaseConfigured && (
            <p className="field-note" role="status">
              Add the Firebase web configuration to the frontend environment
              file to enable sign-in.
            </p>
          )}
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
