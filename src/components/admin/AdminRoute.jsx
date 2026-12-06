import { Navigate, Outlet, useLocation } from "react-router-dom";
import AdminLoader from "./AdminLoader.jsx";
import { useAdminAuth } from "./AdminAuthProvider.jsx";

export default function AdminRoute() {
  const { configured, error, isAdmin, loading, session } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="admin-gate">
        <AdminLoader label="Checking admin access…" />
      </main>
    );
  }

  if (!configured) {
    return (
      <main className="admin-gate">
        <h1>Admin setup required</h1>
        <p>
          Configure the Supabase project and apply the admin schema before
          opening this dashboard.
        </p>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  if (!session) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (error) {
    return (
      <main className="admin-gate">
        <h1>Could not verify admin access</h1>
        <p role="alert">{error}</p>
        <p>
          If the error mentions the missing <code>role</code> column, run
          {" "}supabase/admin-cms.sql in the Supabase SQL Editor.
        </p>
      </main>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ unauthorized: true }} />;
  }

  return <Outlet />;
}
