import { useCallback, useEffect, useState } from "react";
import Button from "../../components/ui/Button.jsx";
import {
  createCategory,
  getAdminCategories,
  updateCategory,
} from "../../services/categoryService.js";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import "../../styles/admin/admin-cms.css";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setCategories(await getAdminCategories());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSavingId("new");
    setError("");
    setNotice("");
    try {
      const category = await createCategory(newName);
      setCategories((current) => [...current, category]);
      setNewName("");
      setNotice(`${category.name} category added.`);
    } catch (createError) {
      setError(createError.message);
    } finally {
      setSavingId("");
    }
  };

  const handleUpdate = async (category, values) => {
    setSavingId(category.id);
    setError("");
    setNotice("");
    try {
      const updated = await updateCategory(category, values);
      setCategories((current) =>
        current.map((item) => (item.id === category.id ? updated : item))
      );
      setNotice(`${updated.name} category updated.`);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Product catalog</span>
          <h1>Categories</h1>
          <p>Rename categories or archive them without changing old products.</p>
        </div>
      </div>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <p>{error}</p>
          <Button onClick={loadCategories} size="sm" variant="secondary">
            Try again
          </Button>
        </div>
      )}
      {notice && (
        <p className="admin-alert admin-alert--success" role="status">
          {notice}
        </p>
      )}

      <form className="admin-panel admin-category-create" onSubmit={handleCreate}>
        <label className="admin-field">
          <span>New category name</span>
          <input
            maxLength={60}
            onChange={(event) => setNewName(event.target.value)}
            required
            value={newName}
          />
        </label>
        <Button disabled={savingId === "new"} type="submit">
          {savingId === "new" ? "Adding…" : "Add category"}
        </Button>
      </form>

      <section className="admin-panel">
        {loading ? (
          <AdminLoader compact label="Loading categories…" />
        ) : categories.length ? (
          <div className="admin-category-list">
            {categories.map((category) => (
              <CategoryRow
                category={category}
                key={category.id}
                isSaving={savingId === category.id}
                onSave={handleUpdate}
              />
            ))}
          </div>
        ) : (
          <p className="admin-empty">No categories have been created.</p>
        )}
      </section>
    </div>
  );
}

function CategoryRow({ category, isSaving, onSave }) {
  const [name, setName] = useState(category.name);

  useEffect(() => setName(category.name), [category.name]);

  const handleSave = (event) => {
    event.preventDefault();
    onSave(category, { name, isActive: category.is_active });
  };

  return (
    <form className="admin-category-row" onSubmit={handleSave}>
      <label className="admin-field">
        <span className="visually-hidden">Category name</span>
        <input
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <span
        className={`admin-status ${
          category.is_active ? "admin-status--published" : "admin-status--draft"
        }`}
      >
        {category.is_active ? "Active" : "Archived"}
      </span>
      <Button disabled={isSaving} size="sm" type="submit" variant="secondary">
        Save name
      </Button>
      <button
        className="admin-table-action"
        disabled={isSaving}
        onClick={() =>
          onSave(category, { name, isActive: !category.is_active })
        }
        type="button"
      >
        {category.is_active ? "Archive" : "Activate"}
      </button>
    </form>
  );
}
