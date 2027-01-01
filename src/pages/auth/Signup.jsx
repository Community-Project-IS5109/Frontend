import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, firebaseConfigured } from "../../lib/firebase";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      if (!auth)
        throw new Error("Firebase is not configured for this frontend.");
      const credential = await createUserWithEmailAndPassword(
        auth,
        formData.get("email"),
        formData.get("password"),
      );
      await updateProfile(credential.user, {
        displayName: formData.get("name"),
      });
      window.location.assign("/dashboard");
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
        <button type="submit" disabled={isSubmitting || !firebaseConfigured}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
        {!firebaseConfigured && (
          <p className="field-note" role="status">
            Firebase web configuration is required to create an account.
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
      <p className="auth-card__footer">
        Already have an account? <a href="/">Log in</a>
      </p>
    </section>
  );
}

export default Signup;
