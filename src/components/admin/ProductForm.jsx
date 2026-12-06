import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";
import { getProductCategories } from "../../services/categoryService.js";

const defaultCategories = ["Candles", "Gift Sets", "Accessories", "Other"];
const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getInitialValues(product) {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: product?.regularPrice ?? product?.price ?? "",
    salePrice: product?.sale_price ?? product?.salePrice ?? "",
    category: product?.category ?? "Candles",
    stockQuantity: product?.stock_quantity ?? product?.stockQuantity ?? 0,
    isFeatured: product?.is_featured ?? product?.isFeatured ?? false,
    isActive: product?.is_active ?? product?.isActive ?? true,
    isPublished: product?.is_published ?? product?.isPublished ?? false,
  };
}

export default function ProductForm({
  product,
  error,
  isSaving = false,
  onSubmit,
}) {
  const [values, setValues] = useState(() => getInitialValues(product));
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [formError, setFormError] = useState("");
  const [preview, setPreview] = useState(product?.image ?? "");
  const [categories, setCategories] = useState(defaultCategories);
  const [categoryError, setCategoryError] = useState("");

  useEffect(() => {
    let active = true;
    getProductCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch((error) => {
        if (active) setCategoryError(error.message);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setValues(getInitialValues(product));
    setImageFile(null);
    setPreview(product?.image ?? "");
  }, [product]);

  useEffect(() => {
    if (!imageFile) return undefined;
    const objectUrl = URL.createObjectURL(imageFile);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const updateField = (event) => {
    const { checked, name, type, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;
    setFormError("");

    setValues((current) => {
      const next = { ...current, [name]: nextValue };
      if (name === "name" && current.slug === slugify(current.name)) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setImageError("");
    if (!file) {
      setImageFile(null);
      setPreview(product?.image ?? "");
      return;
    }
    if (!allowedImageTypes.includes(file.type)) {
      setImageError("Choose a JPG, PNG, or WebP image.");
      setImageFile(null);
      setPreview(product?.image ?? "");
      event.target.value = "";
      return;
    }
    if (file.size > maxImageSize) {
      setImageError("Image must be 5 MB or smaller.");
      setImageFile(null);
      setPreview(product?.image ?? "");
      event.target.value = "";
      return;
    }
    setImageFile(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const price = Number(values.price);
    const salePrice = values.salePrice === "" ? null : Number(values.salePrice);

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a valid product price.");
      return;
    }
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= price)) {
      setFormError("Sale price must be greater than zero and lower than the regular price.");
      return;
    }
    if (!product && !imageFile) {
      setImageError("Choose a product image before saving.");
      return;
    }

    setImageError("");
    setFormError("");
    onSubmit({ ...values, imageFile });
  };

  return (
    <form className="admin-product-form" onSubmit={handleSubmit}>
      <div className="admin-product-form__main">
        {(formError || error) && (
          <p className="admin-alert admin-alert--error" role="alert">
            {formError || error}
          </p>
        )}
        <section className="admin-panel admin-product-form__fields">
          <div className="admin-panel__heading">
            <div>
              <span className="admin-eyebrow">Product details</span>
              <h2>Tell customers about it</h2>
            </div>
          </div>

          <label className="admin-field">
            <span>Product name</span>
            <input
              autoComplete="off"
              name="name"
              onChange={updateField}
              required
              value={values.name}
            />
          </label>

          <label className="admin-field">
            <span>URL slug</span>
            <input
              autoComplete="off"
              name="slug"
              onChange={updateField}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              required
              value={values.slug}
            />
            <small>Lowercase letters, numbers, and hyphens only.</small>
          </label>

          <label className="admin-field">
            <span>Description</span>
            <textarea
              name="description"
              onChange={updateField}
              rows="5"
              required
              value={values.description}
            />
          </label>

          <div className="admin-field-row">
            <label className="admin-field">
              <span>Category</span>
              <select
                name="category"
                onChange={updateField}
                required
                value={values.category}
              >
                {!categories.includes(values.category) && (
                  <option value={values.category}>{values.category}</option>
                )}
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {categoryError && (
                <small className="admin-alert--error" role="alert">
                  Category list could not be loaded: {categoryError}
                </small>
              )}
            </label>
            <label className="admin-field">
              <span>Stock quantity</span>
              <input
                min="0"
                name="stockQuantity"
                onChange={updateField}
                required
                step="1"
                type="number"
                value={values.stockQuantity}
              />
            </label>
          </div>

          <div className="admin-field-row">
            <label className="admin-field">
              <span>Price (PKR)</span>
              <input
                min="1"
                name="price"
                onChange={updateField}
                required
                step="1"
                type="number"
                value={values.price}
              />
            </label>
            <label className="admin-field">
              <span>Sale price (PKR)</span>
              <input
                min="1"
                name="salePrice"
                onChange={updateField}
                step="1"
                type="number"
                value={values.salePrice}
              />
              <small>Leave blank when the product is not on sale.</small>
            </label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <span className="admin-eyebrow">Visibility</span>
              <h2>Choose where it appears</h2>
            </div>
          </div>
          <label className="admin-check">
            <input
              checked={values.isActive}
              name="isActive"
              onChange={updateField}
              type="checkbox"
            />
            <span>
              <strong>Active</strong>
              <small>Inactive products are hidden from the public catalog.</small>
            </span>
          </label>
          <label className="admin-check">
            <input
              checked={values.isPublished}
              name="isPublished"
              onChange={updateField}
              type="checkbox"
            />
            <span>
              <strong>Published</strong>
              <small>Publish this product on the storefront.</small>
            </span>
          </label>
          <label className="admin-check">
            <input
              checked={values.isFeatured}
              name="isFeatured"
              onChange={updateField}
              type="checkbox"
            />
            <span>
              <strong>Featured</strong>
              <small>Include it in the featured products section.</small>
            </span>
          </label>
        </section>
      </div>

      <aside className="admin-product-form__aside">
        <section className="admin-panel admin-image-panel">
          <div className="admin-panel__heading">
            <div>
              <span className="admin-eyebrow">Product image</span>
              <h2>Make it shine</h2>
            </div>
          </div>
          <div className="admin-image-preview">
            {preview ? (
              <img src={preview} alt="Product image preview" />
            ) : (
              <span>Image preview will appear here</span>
            )}
          </div>
          <label className="admin-field">
            <span>{product?.image ? "Replace image" : "Upload image"}</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              type="file"
            />
            <small>JPG, PNG, or WebP · maximum 5 MB.</small>
            {imageError && (
              <small className="admin-alert--error" role="alert">
                {imageError}
              </small>
            )}
          </label>
        </section>

        <Button
          className="admin-submit-button"
          disabled={isSaving}
          size="md"
          type="submit"
        >
          {isSaving ? "Saving…" : product ? "Save changes" : "Create product"}
        </Button>
      </aside>
    </form>
  );
}
