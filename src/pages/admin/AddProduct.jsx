import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductForm from "../../components/admin/ProductForm.jsx";
import { createProduct } from "../../services/productService.js";

export default function AddProduct() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (values) => {
    setError("");
    setIsSaving(true);
    try {
      const product = await createProduct(values);
      navigate("/admin/products", {
        replace: true,
        state: { notice: `${product.name} was created.` },
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Grow your collection</span>
          <h1>Add new product</h1>
          <p>Product images and details are saved securely to Supabase.</p>
        </div>
        <Link className="admin-text-link" to="/admin/products">
          Back to products
        </Link>
      </div>
      <ProductForm error={error} isSaving={isSaving} onSubmit={handleSubmit} />
    </div>
  );
}
