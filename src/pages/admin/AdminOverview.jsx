import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../config/business.js";
import { getAdminProducts } from "../../services/productService.js";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAdminAuth } from "../../components/admin/AdminAuthProvider.jsx";

function formatUpdatedAt(value) {
  if (!value) return "Recently";
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function AdminOverview() {
  const { role } = useAdminAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (role === "Editor") {
      setLoading(false);
      return undefined;
    }

    let active = true;
    getAdminProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [role]);

  const activeProducts = products.filter(
    (product) => product.isActive && product.isPublished
  );
  const outOfStock = products.filter((product) => product.stockQuantity <= 0);

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Your business at a glance</span>
          <h1>Good to see you.</h1>
          <p>Keep your products fresh and your storefront blooming.</p>
        </div>
        {role !== "Editor" && (
          <Button to="/admin/products/new" size="md">
            Add a product
          </Button>
        )}
      </div>

      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          Could not load dashboard data: {error}
        </p>
      )}

      {role !== "Editor" ? (
      <section className="admin-stat-grid" aria-label="Product summary">
        <article className="admin-stat-card">
          <span>Total products</span>
          <strong>{loading || error ? "—" : products.length}</strong>
          <small>Products in your catalog</small>
        </article>
        <article className="admin-stat-card admin-stat-card--rose">
          <span>Active products</span>
          <strong>{loading || error ? "—" : activeProducts.length}</strong>
          <small>Published and visible to customers</small>
        </article>
        <article className="admin-stat-card admin-stat-card--sage">
          <span>Out of stock</span>
          <strong>{loading || error ? "—" : outOfStock.length}</strong>
          <small>Products needing a stock update</small>
        </article>
      </section>
      ) : (
        <section className="admin-panel">
          <h2>Website editing access</h2>
          <p>
            Your role can update storefront content, appearance and team
            profiles. Product management statistics are limited to catalog
            roles.
          </p>
          <Button to="/admin/website" size="sm">
            Customize website
          </Button>
        </section>
      )}

      {role !== "Editor" && <section className="admin-panel admin-recent-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-eyebrow">Catalog activity</span>
            <h2>Recently updated products</h2>
          </div>
          <Link className="admin-text-link" to="/admin/products">
            View all products
          </Link>
        </div>

        {loading ? (
          <AdminLoader compact label="Loading product updates…" />
        ) : error ? (
          <p className="admin-empty">
            Product updates are unavailable until the data connection is restored.
          </p>
        ) : products.length === 0 ? (
          <div className="admin-empty">
            <p>No products yet. Add the first item to your catalog.</p>
            <Link className="admin-text-link" to="/admin/products/new">
              Create a product
            </Link>
          </div>
        ) : (
          <div className="admin-recent-list">
            {products.slice(0, 5).map((product) => (
              <Link
                className="admin-recent-item"
                key={product.id}
                to={`/admin/products/${product.id}/edit`}
              >
                <span className="admin-recent-item__image">
                  <img src={product.image} alt="" />
                </span>
                <span className="admin-recent-item__details">
                  <strong>{product.name}</strong>
                  <small>
                    {product.category} · Updated {formatUpdatedAt(product.updated_at)}
                  </small>
                </span>
                <span className="admin-recent-item__price">
                  {formatPrice(product.price)}
                </span>
                <span
                  className={`admin-status ${
                    product.isPublished && product.isActive
                      ? "admin-status--published"
                      : "admin-status--draft"
                  }`}
                >
                  {product.isPublished && product.isActive ? "Published" : "Draft"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>}
    </div>
  );
}
