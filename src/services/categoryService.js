import {
  supabase,
  supabaseConfigurationError,
  requireSupabase,
} from "./supabase.js";

const fallbackCategories = ["Candles", "Gift Sets", "Accessories", "Other"];

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanCategoryName(value) {
  const name = typeof value === "string" ? value.trim() : "";
  if (name.length < 2 || name.length > 60) {
    throw new Error("Category name must be between 2 and 60 characters.");
  }
  return name;
}

export async function getProductCategories() {
  if (!supabase && !supabaseConfigurationError) return fallbackCategories;
  const client = requireSupabase();
  const { data, error } = await client
    .from("product_categories")
    .select("name")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data.map((category) => category.name);
}

export async function getAdminCategories() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("product_categories")
    .select("id, name, slug, is_active, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createCategory(value) {
  const client = requireSupabase();
  const name = cleanCategoryName(value);
  const slug = slugify(name);
  if (!slug) throw new Error("Category name needs at least one letter or number.");

  const { data, error } = await client
    .from("product_categories")
    .insert({ name, slug })
    .select("id, name, slug, is_active, sort_order")
    .single();

  if (error) throw error;
  return data;
}

export async function updateCategory(category, values) {
  const client = requireSupabase();
  const name = cleanCategoryName(values.name);
  const slug = slugify(name);
  if (!slug) throw new Error("Category name needs at least one letter or number.");

  const { data, error } = await client
    .from("product_categories")
    .update({ name, slug, is_active: Boolean(values.isActive) })
    .eq("id", category.id)
    .select("id, name, slug, is_active, sort_order")
    .single();

  if (error) throw error;
  return data;
}
