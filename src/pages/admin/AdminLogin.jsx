import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import { useAdminAuth } from "../../components/admin/AdminAuthProvider.jsx";
import "../../styles/admin/admin-login.css";

export default function AdminLogin() {
  const {
    configured,
    error: authError,
    isAdmin,
    loading,
    session,
    signIn,
    signOut,
  } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (session && isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [isAdmin, navigate, session]);

  if (loading) {
    return (
      <main className="admin-login__loading">
        <AdminLoader label="Checking your session…" />
      </main>
    );
  }

  if (session && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      await signIn({ email, password });
      navigate(location.state?.from ?? "/admin", { replace: true });
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setFormError("");
    try {
      await signOut();
    } catch (error) {
      setFormError(error.message);
    }
  };

  return (
    <main className="admin-login">
      <section className="admin-login__card">
        <Link className="admin-login__brand" to="/">
          CraftBloom
        </Link>
        <span className="admin-eyebrow">Private workspace</span>
        <h1>Welcome back.</h1>
        <p className="admin-login__intro">
          Sign in with an authorized CraftBloom admin account.
        </p>

        {!configured && (
          <div className="admin-alert admin-alert--error" role="alert">
            <strong>Supabase setup is required.</strong>
            <p>
              Add the project URL and public anon key to your local environment,
              then apply the database setup in <code>docs/admin-setup.md</code>.
            </p>
            {authError && <p>{authError}</p>}
          </div>
        )}

        {location.state?.unauthorized && (
          <p className="admin-alert admin-alert--error" role="alert">
            This account is not authorized to access the admin area.
          </p>
        )}

        {session && !isAdmin && (
          <div className="admin-alert admin-alert--error" role="alert">
            <p>
              This signed-in account does not have admin access.
              {authError ? ` ${authError}` : ""}
            </p>
            <button type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        )}

        {!session && configured && authError && (
          <p className="admin-alert admin-alert--error" role="alert">
            {authError}
          </p>
        )}

        {formError && (
          <p className="admin-alert admin-alert--error" role="alert">
            {formError}
          </p>
        )}

        <form className="admin-login__form" onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Email address</span>
            <input
              autoComplete="username"
              disabled={!configured || isSubmitting}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              disabled={!configured || isSubmitting}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button
            className="admin-login__submit"
            disabled={!configured || isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in…" : "Sign in securely"}
          </button>
        </form>

        <Link className="admin-login__back" to="/">
          Return to CraftBloom
        </Link>
      </section>
    </main>
  );
}
