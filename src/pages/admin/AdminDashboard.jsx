import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar.jsx";
import AdminOrderNotifications from "../../components/admin/AdminOrderNotifications.jsx";
import { useAdminAuth } from "../../components/admin/AdminAuthProvider.jsx";

const pageNames = {
  "/admin": "Overview",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/products/new": "Add new product",
  "/admin/orders": "Orders",
  "/admin/promotions": "Promotions",
  "/admin/settings": "Website settings",
  "/admin/website": "Customize website",
  "/admin/users": "Admin users",
  "/admin/activity": "Activity log",
};

export default function AdminDashboard() {
  const location = useLocation();
  const { role } = useAdminAuth();
  const pageName =
    pageNames[location.pathname] ??
    (location.pathname.startsWith("/admin/products/")
      ? "Edit product"
      : "Admin");

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-layout__main">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">CraftBloom / Admin workspace</span>
            <p>{pageName}</p>
          </div>
          <div className="admin-topbar__account">
            {["Owner", "Admin", "Product Manager"].includes(role) && (
              <AdminOrderNotifications />
            )}
            <span className="admin-topbar__status">
              <span aria-hidden="true" />
              Secure workspace
            </span>
            <span className="admin-topbar__badge">{role ?? "Authorized"}</span>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
