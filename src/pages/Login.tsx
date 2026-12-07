import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AdminApiError, authenticateAdmin } from "../api";

export default function Login({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await authenticateAdmin(token);
      setToken("");
      onAuthenticated();
      const requestedPath = (
        location.state as { from?: { pathname?: string } } | null
      )?.from?.pathname;
      const destination =
        requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
          ? requestedPath
          : "/";
      navigate(destination, { replace: true });
    } catch (reason) {
      if (reason instanceof AdminApiError && reason.status === 400) {
        setError("Enter your administrator token to sign in.");
      } else if (reason instanceof AdminApiError && reason.status === 401) {
        setError("That token was not accepted. Check it and try again.");
      } else if (reason instanceof AdminApiError && reason.status === 403) {
        setError("This token does not have permission to access the admin dashboard.");
      } else {
        setError("Could not verify the token. Check the API connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="brand-mark">250</div>
          <div>
            <strong>Card250</strong>
            <span>Administration</span>
          </div>
        </div>

        <div className="login-heading">
          <p className="login-eyebrow">SECURE CONSOLE</p>
          <h1 id="login-title">Administrator sign in</h1>
          <p>Enter your administrator access token to continue.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-token">Administrator token</label>
          <input
            id="admin-token"
            type="password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            value={token}
            onInput={(event) => {
              setToken(event.currentTarget.value);
              setError(null);
            }}
            onChange={(event) => {
              setToken(event.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
          />
          {error && (
            <p className="login-error" id="login-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting}>
            {submitting ? "Verifying…" : "Sign in"}
          </button>
        </form>

        <p className="login-note">
          Your token stays in this form after a connection error so you can retry.
          It is not saved in this browser.
        </p>
      </section>
    </main>
  );
}
