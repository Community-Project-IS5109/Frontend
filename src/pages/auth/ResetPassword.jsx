import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, firebaseConfigured } from "../../lib/firebase";

function ResetPassword() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSent(false);
    const email = new FormData(event.currentTarget).get("email");
    try {
      if (!auth)
        throw new Error("Firebase is not configured for this frontend.");
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <section className="auth-card" aria-labelledby="reset-title">
      <a className="back-link" href="/">
        ← Back to login
      </a>
      <h1 id="reset-title">Reset password</h1>
      <p className="auth-card__intro">
        Enter your email and we will send you a reset link.
      </p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="reset-email">
          Email address
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>
        <button type="submit" disabled={!firebaseConfigured}>
          Send reset link
        </button>
        {sent && <p role="status">Password reset email sent.</p>}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

export default ResetPassword;
