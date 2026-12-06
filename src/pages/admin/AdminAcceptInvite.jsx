import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import { useAdminAuth } from "../../components/admin/AdminAuthProvider.jsx";
import { supabase } from "../../services/supabase.js";
import "../../styles/admin/admin-login.css";

export default function AdminAcceptInvite() {
  const { error: authError, isAdmin, loading, session } = useAdminAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (!supabase) {
      setError("Supabase is not configured for this website.");
      return;
    }

    setSaving(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      navigate("/admin", { replace: true });
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-login__loading">
        <AdminLoader label="Verifying your invitation…" />
      </main>
    );
  }

  const invitationError = !session
    ? "This invitation link is invalid or expired. Ask the Owner to send a new invitation."
    : !isAdmin
      ? authError || "This invitation does not have admin access. Contact the Owner."
      : "";

  return (
    <main className="admin-login">
      <section className="admin-login__card">
        <Link className="admin-login__brand" to="/">
          CraftBloom
        </Link>
        <span className="admin-eyebrow">Private workspace</span>
        <h1>Set your password.</h1>
        <p className="admin-login__intro">
          {session?.user?.email
            ? `Finish setting up access for ${session.user.email}.`
            : "Complete your invitation to join the CraftBloom team."}
        </p>

        {invitationError ? (
          <div className="admin-alert admin-alert--error" role="alert">
            {invitationError}
          </div>
        ) : (
          <form className="admin-login__form" onSubmit={handleSubmit}>
            <label className="admin-field">
              <span>New password</span>
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <label className="admin-field">
              <span>Confirm password</span>
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
            {error && (
              <p className="admin-alert admin-alert--error" role="alert">
                {error}
              </p>
            )}
            <button
              className="admin-login__submit"
              disabled={saving}
              type="submit"
            >
              {saving ? "Saving password…" : "Accept invitation"}
            </button>
          </form>
        )}

        <Link className="admin-login__back" to="/admin/login">
          Back to admin sign in
        </Link>
      </section>
    </main>
  );
}
