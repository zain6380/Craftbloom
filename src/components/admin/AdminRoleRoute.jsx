import { Navigate, Outlet } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthProvider.jsx";

export default function AdminRoleRoute({ roles }) {
  const { role } = useAdminAuth();

  if (!roles.includes(role)) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
