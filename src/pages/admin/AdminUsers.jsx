import { useCallback, useEffect, useMemo, useState } from "react";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import Button from "../../components/ui/Button.jsx";
import {
  createAdminUser,
  listAdminUsers,
  removeAdminUser,
  setAdminUserPassword,
  updateAdminUserRole,
} from "../../services/adminUserService.js";
import "../../styles/admin/admin-users.css";

const roles = ["Owner", "Admin", "Editor", "Product Manager"];
const roleDetails = [
  { role: "Owner", detail: "Full access, including staff and roles." },
  { role: "Admin", detail: "Products and all website content." },
  { role: "Editor", detail: "Website appearance, content and team." },
  { role: "Product Manager", detail: "Products, categories and promotions." },
];

function getInitials(email) {
  return email
    .split("@")[0]
    .split(/[._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Editor");
  const [creationMode, setCreationMode] = useState("invite");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordTarget, setPasswordTarget] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [confirmMemberPassword, setConfirmMemberPassword] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await listAdminUsers());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return users;
    return users.filter((user) =>
      `${user.email} ${user.role}`.toLowerCase().includes(normalizedQuery)
    );
  }, [query, users]);

  const pendingCount = users.filter((user) => user.status === "pending").length;
  const ownerCount = users.filter((user) => user.role === "Owner").length;
  const passwordTargetUser = users.find(
    (user) => user.user_id === passwordTarget
  );

  const handleCreate = async (event) => {
    event.preventDefault();
    if (creationMode === "password" && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setBusy("create");
    setError("");
    setNotice("");
    try {
      const result = await createAdminUser(
        email.trim(),
        role,
        creationMode === "password" ? password : undefined
      );
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setNotice(result.message);
      await loadUsers();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setBusy("");
    }
  };

  const handleSetPassword = async (event) => {
    event.preventDefault();
    if (memberPassword !== confirmMemberPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (!passwordTargetUser) return;

    setBusy(passwordTargetUser.user_id);
    setError("");
    setNotice("");
    try {
      const result = await setAdminUserPassword(
        passwordTargetUser.user_id,
        memberPassword
      );
      setNotice(result.message);
      setPasswordTarget("");
      setMemberPassword("");
      setConfirmMemberPassword("");
      await loadUsers();
    } catch (passwordError) {
      setError(passwordError.message);
    } finally {
      setBusy("");
    }
  };

  const closePasswordForm = () => {
    setPasswordTarget("");
    setMemberPassword("");
    setConfirmMemberPassword("");
  };

  const handleRoleChange = async (user, nextRole) => {
    setBusy(user.user_id);
    setError("");
    setNotice("");
    try {
      const result = await updateAdminUserRole(user.user_id, nextRole);
      setNotice(result.message);
      await loadUsers();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setBusy("");
    }
  };

  const handleRemove = async (user) => {
    if (
      !window.confirm(
        `Remove admin dashboard access for ${user.email}? Their Supabase login account will be kept.`
      )
    ) {
      return;
    }
    setBusy(user.user_id);
    setError("");
    setNotice("");
    try {
      const result = await removeAdminUser(user.user_id);
      setNotice(result.message);
      await loadUsers();
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="admin-page admin-users-page">
      <header className="admin-users-heading">
        <div>
          <span className="admin-eyebrow">Private workspace / access</span>
          <h1>People &amp; permissions</h1>
          <p>Invite your team and give everyone the access they need.</p>
        </div>
        <span className="admin-users-heading__count">
          {users.length} {users.length === 1 ? "member" : "members"}
        </span>
      </header>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <p>{error}</p>
          <Button onClick={loadUsers} size="sm" variant="secondary">
            Retry
          </Button>
        </div>
      )}
      {notice && (
        <p className="admin-alert admin-alert--success" role="status">
          {notice}
        </p>
      )}

      <section className="admin-users-stats" aria-label="Team summary">
        <article className="admin-users-stat">
          <span>Team members</span>
          <strong>{users.length}</strong>
          <small>Accounts with dashboard access</small>
        </article>
        <article className="admin-users-stat admin-users-stat--rose">
          <span>Owners</span>
          <strong>{ownerCount}</strong>
          <small>Full access to the workspace</small>
        </article>
        <article className="admin-users-stat admin-users-stat--sage">
          <span>Invites pending</span>
          <strong>{pendingCount}</strong>
          <small>Waiting for email confirmation</small>
        </article>
      </section>

      <section className="admin-users-invite admin-panel">
        <div className="admin-users-invite__copy">
          <span className="admin-eyebrow">Bring someone in</span>
          <h2>
            {creationMode === "password"
              ? "Create an account"
              : "Invite a team member"}
          </h2>
          <p>
            {creationMode === "password"
              ? "Create access without sending email. Share the password with the new member using a secure channel."
              : "They’ll receive a secure email to finish setting up their account. Existing Supabase users can be added by email too."}
          </p>
          <div className="admin-users-security">
            <span aria-hidden="true">✓</span>
            {creationMode === "password"
              ? "The password is sent securely to Supabase and never stored here."
              : "Passwords are never shared or handled here."}
          </div>
        </div>
        <form className="admin-users-invite__form" onSubmit={handleCreate}>
          <div className="admin-users-mode" role="group" aria-label="Account setup method">
            <button
              aria-pressed={creationMode === "invite"}
              className={creationMode === "invite" ? "is-active" : ""}
              disabled={Boolean(busy)}
              onClick={() => {
                setCreationMode("invite");
                setPassword("");
                setConfirmPassword("");
                setError("");
              }}
              type="button"
            >
              Email invite
            </button>
            <button
              aria-pressed={creationMode === "password"}
              className={creationMode === "password" ? "is-active" : ""}
              disabled={Boolean(busy)}
              onClick={() => {
                setCreationMode("password");
                setPassword("");
                setConfirmPassword("");
                setError("");
              }}
              type="button"
            >
              Set password now
            </button>
          </div>
          <label className="admin-field">
            <span>Email address</span>
            <input
              autoComplete="email"
              disabled={Boolean(busy)}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
              type="email"
              value={email}
            />
          </label>
          <label className="admin-field">
            <span>Role</span>
            <select
              disabled={Boolean(busy)}
              onChange={(event) => setRole(event.target.value)}
              value={role}
            >
              {roles.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          {creationMode === "password" && (
            <>
              <label className="admin-field">
                <span>Initial password</span>
                <input
                  autoComplete="new-password"
                  disabled={Boolean(busy)}
                  maxLength={72}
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
                  disabled={Boolean(busy)}
                  maxLength={72}
                  minLength={8}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </label>
            </>
          )}
          <Button
            className="admin-users-invite__submit"
            disabled={Boolean(busy)}
            type="submit"
          >
            {busy === "create"
              ? creationMode === "password"
                ? "Creating account…"
                : "Sending invite…"
              : creationMode === "password"
                ? "Create account"
                : "Send invitation"}
          </Button>
        </form>
      </section>

      <section className="admin-users-roles">
        <div className="admin-users-section-heading">
          <div>
            <span className="admin-eyebrow">Access levels</span>
            <h2>Choose the right role</h2>
          </div>
          <p>Permissions are enforced by Supabase, not just hidden in the UI.</p>
        </div>
        <div className="admin-users-role-grid">
          {roleDetails.map((item) => (
            <article className="admin-users-role-card" key={item.role}>
              <span className="admin-users-role-card__mark" aria-hidden="true">
                {item.role.slice(0, 1)}
              </span>
              <div>
                <h3>{item.role}</h3>
                <p>{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-users-list">
        <div className="admin-users-section-heading">
          <div>
            <span className="admin-eyebrow">Workspace directory</span>
            <h2>Admin accounts</h2>
          </div>
          <label className="admin-users-search">
            <span className="admin-sr-only">Search admin accounts</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by email or role"
              type="search"
              value={query}
            />
          </label>
        </div>

        <div className="admin-users-table-wrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Added</th>
                <th scope="col">
                  <span className="admin-sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="admin-users-empty" colSpan="5">
                    <AdminLoader compact label="Loading workspace members…" />
                  </td>
                </tr>
              ) : visibleUsers.length ? (
                visibleUsers.map((user) => (
                  <tr key={user.user_id}>
                    <td>
                      <div className="admin-users-member">
                        <span className="admin-users-avatar" aria-hidden="true">
                          {getInitials(user.email)}
                        </span>
                        <span className="admin-users-member__text">
                          <strong>{user.email}</strong>
                          {user.isSelf && <small>Your account</small>}
                        </span>
                      </div>
                    </td>
                    <td>
                      <select
                        aria-label={`Role for ${user.email}`}
                        disabled={Boolean(busy) || user.isSelf}
                        onChange={(event) =>
                          handleRoleChange(user, event.target.value)
                        }
                        value={user.role}
                      >
                        {roles.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span
                        className={`admin-users-status${user.status === "pending" ? " is-pending" : ""}`}
                      >
                        <span aria-hidden="true" />
                        {user.status === "pending" ? "Invite pending" : "Active"}
                      </span>
                    </td>
                    <td className="admin-users-date">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="admin-users-actions">
                      {!user.isSelf && (
                        <div className="admin-users-actions__group">
                          <button
                            className="admin-users-set-password"
                            disabled={Boolean(busy)}
                            onClick={() => {
                              setError("");
                              setPasswordTarget(user.user_id);
                              setMemberPassword("");
                              setConfirmMemberPassword("");
                            }}
                            type="button"
                          >
                            Set password
                          </button>
                          <button
                            className="admin-users-remove"
                            disabled={Boolean(busy)}
                            onClick={() => handleRemove(user)}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="admin-users-empty" colSpan="5">
                    {query
                      ? "No accounts match your search."
                      : "No admin accounts were found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {passwordTargetUser && (
          <form
            className="admin-users-password-form admin-panel"
            onSubmit={handleSetPassword}
          >
            <div>
              <span className="admin-eyebrow">Update credentials</span>
              <h3>Set password for {passwordTargetUser.email}</h3>
              <p>
                This confirms the email address and sends no recovery email.
                Share the password with the account owner securely.
              </p>
            </div>
            <label className="admin-field">
              <span>New password</span>
              <input
                autoComplete="new-password"
                disabled={Boolean(busy)}
                maxLength={72}
                minLength={8}
                onChange={(event) => setMemberPassword(event.target.value)}
                required
                type="password"
                value={memberPassword}
              />
            </label>
            <label className="admin-field">
              <span>Confirm new password</span>
              <input
                autoComplete="new-password"
                disabled={Boolean(busy)}
                maxLength={72}
                minLength={8}
                onChange={(event) =>
                  setConfirmMemberPassword(event.target.value)
                }
                required
                type="password"
                value={confirmMemberPassword}
              />
            </label>
            <div className="admin-users-password-form__actions">
              <button
                className="admin-users-cancel"
                disabled={Boolean(busy)}
                onClick={closePasswordForm}
                type="button"
              >
                Cancel
              </button>
              <Button disabled={Boolean(busy)} type="submit">
                {busy === passwordTargetUser.user_id
                  ? "Saving…"
                  : "Set password"}
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
