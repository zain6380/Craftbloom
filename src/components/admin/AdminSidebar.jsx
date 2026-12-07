import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthProvider.jsx";

const linkGroups = [
  {
    label: "Workspace",
    links: [
      {
        to: "/admin",
        label: "Overview",
        index: "01",
        roles: ["Owner", "Admin", "Editor", "Product Manager"],
      },
    ],
  },
  {
    label: "Catalog",
    links: [
      {
        to: "/admin/products",
        label: "Products",
        index: "02",
        roles: ["Owner", "Admin", "Product Manager"],
      },
      {
        to: "/admin/categories",
        label: "Categories",
        index: "03",
        roles: ["Owner", "Admin", "Product Manager"],
      },
      {
        to: "/admin/products/new",
        label: "Add new product",
        index: "04",
        roles: ["Owner", "Admin", "Product Manager"],
      },
      {
        to: "/admin/orders",
        label: "Orders",
        index: "05",
        roles: ["Owner", "Admin", "Product Manager"],
      },
    ],
  },
  {
    label: "Storefront",
    links: [
      {
        to: "/admin/promotions",
        label: "Promotions",
        index: "06",
        roles: ["Owner", "Admin", "Product Manager"],
      },
      {
        to: "/admin/website",
        label: "Customize website",
        index: "07",
        roles: ["Owner", "Admin", "Editor"],
      },
      {
        to: "/admin/settings",
        label: "Team photos",
        index: "08",
        roles: ["Owner", "Admin", "Editor"],
      },
    ],
  },
  {
    label: "Access",
    links: [
      {
        to: "/admin/users",
        label: "Admin users",
        index: "09",
        roles: ["Owner"],
      },
    ],
  },
  {
    label: "Monitoring",
    links: [
      {
        to: "/admin/activity",
        label: "Activity log",
        index: "10",
        roles: ["Owner", "Admin"],
      },
    ],
  },
];

export default function AdminSidebar() {
  const { role, session, signOut } = useAdminAuth();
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
        <small>ADMIN CONSOLE</small>
      </Link>

      <nav className="admin-sidebar__nav" aria-label="Admin dashboard">
        {linkGroups.map(({ label, links: groupLinks }) => {
          const visibleLinks = groupLinks.filter((link) =>
            link.roles.includes(role)
          );
          if (!visibleLinks.length) return null;

          return (
            <div className="admin-sidebar__group" key={label}>
              <p className="admin-sidebar__label">{label}</p>
              {visibleLinks.map((link) => {
                const active = isActive(link);
                return (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={`admin-sidebar__link${
                      active ? " is-active" : ""
                    }`}
                    key={link.to}
                    to={link.to}
                  >
                    <span className="admin-sidebar__index" aria-hidden="true">
                      {link.index}
                    </span>
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="admin-sidebar__bottom">
        <div className="admin-sidebar__user">
          <span className="admin-sidebar__avatar" aria-hidden="true">
            {(session?.user?.email?.[0] ?? "A").toUpperCase()}
          </span>
          <span className="admin-sidebar__user-details">
            <strong>{session?.user?.email ?? "Admin account"}</strong>
            <small>{role ?? "Authorized"} access</small>
          </span>
        </div>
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
