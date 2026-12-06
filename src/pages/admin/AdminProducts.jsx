import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { formatPrice } from "../../config/business.js";
import {
  deleteProduct,
  getAdminProducts,
} from "../../services/productService.js";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import Button from "../../components/ui/Button.jsx";

export default function AdminProducts() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice ?? "");
  const [deletingId, setDeletingId] = useState("");

  const loadProducts = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setProducts(await getAdminProducts());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(product.id);
    setError("");
    setNotice("");
    try {
      const result = await deleteProduct(product.id);
      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );
      setNotice(result.warning ?? `${product.name} was deleted.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Manage your catalog</span>
          <h1>Products</h1>
          <p>Add, update, publish, and manage stock for your products.</p>
        </div>
        <Button to="/admin/products/new" size="md">
          Add new product
        </Button>
      </div>

      {notice && (
        <p className="admin-alert admin-alert--success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      )}

      <section className="admin-panel admin-products-panel">
        {loading ? (
          <AdminLoader compact label="Loading products…" />
        ) : error && products.length === 0 ? (
          <div className="admin-empty">
            <h2>Products could not be loaded.</h2>
            <p>Check your Supabase connection and admin permissions.</p>
            <Button onClick={loadProducts} variant="secondary">
              Try again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="admin-empty">
            <h2>Your catalog is ready for its first product.</h2>
            <p>Add a product to begin managing your storefront.</p>
            <Button to="/admin/products/new">Add a product</Button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Visibility</th>
                  <th scope="col">Updated</th>
                  <th scope="col">
                    <span className="admin-sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-table-product">
                        <img src={product.image} alt="" />
                        <span>
                          <strong>{product.name}</strong>
                          <small>{product.category}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="admin-price">
                        {formatPrice(product.price)}
                      </span>
                      {product.salePrice && (
                        <small className="admin-old-price">
                          {formatPrice(product.regularPrice)}
                        </small>
                      )}
                    </td>
                    <td>
                      <span
                        className={
                          product.stockQuantity <= 0
                            ? "admin-stock admin-stock--empty"
                            : "admin-stock"
                        }
                      >
                        {product.stockQuantity}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-status ${
                          product.isPublished && product.isActive
                            ? "admin-status--published"
                            : "admin-status--draft"
                        }`}
                      >
                        {product.isPublished && product.isActive
                          ? "Published"
                          : "Draft"}
                      </span>
                    </td>
                    <td className="admin-table-date">
                      {product.updated_at
                        ? new Intl.DateTimeFormat("en-PK", {
                            dateStyle: "medium",
                          }).format(new Date(product.updated_at))
                        : "—"}
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <Link
                          className="admin-table-action"
                          to={`/admin/products/${product.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-table-action admin-table-action--delete"
                          disabled={deletingId === product.id}
                          onClick={() => handleDelete(product)}
                          type="button"
                        >
                          {deletingId === product.id ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
