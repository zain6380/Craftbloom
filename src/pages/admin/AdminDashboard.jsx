import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar.jsx";

const pageNames = {
  "/admin": "Overview",
  "/admin/products": "Products",
  "/admin/products/new": "Add new product",
  "/admin/orders": "Orders",
  "/admin/promotions": "Promotions",
  "/admin/settings": "Website settings",
};

export default function AdminDashboard() {
  const location = useLocation();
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
            <span className="admin-eyebrow">CraftBloom management</span>
            <p>{pageName}</p>
          </div>
          <span className="admin-topbar__badge">Private admin</span>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
