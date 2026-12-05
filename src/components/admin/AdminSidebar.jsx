import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthProvider.jsx";

const links = [
  { to: "/admin", label: "Overview", index: "01", end: true },
  { to: "/admin/products", label: "Products", index: "02" },
  { to: "/admin/products/new", label: "Add new product", index: "03" },
  { to: "/admin/orders", label: "Orders", index: "04" },
  { to: "/admin/promotions", label: "Promotions", index: "05" },
  { to: "/admin/settings", label: "Website settings", index: "06" },
];

export default function AdminSidebar() {
  const { signOut } = useAdminAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const isActive = (link) => {
    if (link.to === "/admin") return pathname === "/admin";
    if (link.to === "/admin/products") {
      return (
        pathname === "/admin/products" ||
        /^\/admin\/products\/[^/]+\/edit$/.test(pathname)
      );
    }
    return pathname === link.to;
  };

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await signOut();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  return (
    <aside className="admin-sidebar">
      <Link className="admin-sidebar__brand" to="/admin" aria-label="CraftBloom admin home">
        <span>CraftBloom</span>
        <small>PRIVATE STUDIO</small>
      </Link>

      <nav className="admin-sidebar__nav" aria-label="Admin dashboard">
        <p className="admin-sidebar__label">Workspace</p>
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={
              `admin-sidebar__link${isActive(link) ? " is-active" : ""}`
            }
          >
            <span className="admin-sidebar__index" aria-hidden="true">
              {link.index}
            </span>
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>

      <div className="admin-sidebar__bottom">
        <span className="admin-sidebar__private">Authorized access only</span>
        {logoutError && (
          <p className="admin-alert admin-alert--error" role="alert">
            {logoutError}
          </p>
        )}
        <button
          className="admin-sidebar__logout"
          type="button"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
