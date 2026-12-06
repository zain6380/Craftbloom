import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import ProductForm from "../../components/admin/ProductForm.jsx";
import {
  getAdminProduct,
  updateProduct,
} from "../../services/productService.js";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadProduct = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const result = await getAdminProduct(id);
      if (!result) {
        setError("This product could not be found.");
      } else {
        setProduct(result);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleSubmit = async (values) => {
    setError("");
    setIsSaving(true);
    try {
      const result = await updateProduct(id, values, product);
      navigate("/admin/products", {
        replace: true,
        state: {
          notice: result.warning ?? `${result.product.name} was updated.`,
        },
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <AdminLoader label="Loading product…" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="admin-page">
        <div className="admin-alert admin-alert--error" role="alert">
          {error || "This product could not be found."}
        </div>
        <Link className="admin-text-link" to="/admin/products">
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Update your catalog</span>
          <h1>Edit product</h1>
          <p>Changes to published products appear on the storefront.</p>
        </div>
        <Link className="admin-text-link" to="/admin/products">
          Back to products
        </Link>
      </div>
      <ProductForm
        error={error}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        product={product}
      />
    </div>
  );
}
