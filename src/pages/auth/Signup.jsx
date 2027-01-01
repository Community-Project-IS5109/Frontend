import { useState } from "react";
import { publicApiRequest } from "../../lib/api";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      await publicApiRequest("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
          requestedRole: formData.get("requestedRole"),
        }),
      });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.message);
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="auth-card auth-card--signup"
      aria-labelledby="signup-title"
    >
      <a className="back-link" href="/">
        ← Back to login
      </a>
      <h1 id="signup-title">Create an account</h1>
      <p className="auth-card__intro">
        Set up your Forest Hill Tea dashboard account.
      </p>
      {submitted ? (
        <div role="status" className="form-section">
          <h2>Request submitted</h2>
          <p>
            Your account is waiting for administrator approval. You can sign in
            after it has been approved.
          </p>
          <a href="/">Return to login</a>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="signup-name">
            Full name
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              required
            />
          </label>
          <label htmlFor="signup-email">
            Email address
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@foresthill.example"
              required
            />
          </label>
          <label htmlFor="signup-role">
            Requested role
            <select
              id="signup-role"
              name="requestedRole"
              defaultValue="manager"
            >
              <option value="manager">Manager</option>
              <option value="data_entry">Data Entry</option>
            </select>
          </label>
          <label htmlFor="signup-password">
            Password
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      <p className="auth-card__footer">
        Already have an account? <a href="/">Log in</a>
      </p>
    </section>
  );
}

export default Signup;
